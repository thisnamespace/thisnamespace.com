// Turns the `serve` config into the two files a static host reads, so the site can be
// served from Railway's CDN with no server of ours running.
//   _headers     the response headers for each file
//   _redirects   the redirects
// scripts/prerender.mjs writes both into dist/. Both come from serve.build.json, so
// serve.config.json stays the one place headers and redirects are edited.

/**
 * Turns one of the config's "source" patterns into a test for a file's path. It knows the
 * pieces this config uses: `**`, `*` and `@(a|b)`. Anything else throws, so a new kind of
 * pattern stops the build instead of quietly matching nothing on the live site.
 */
const matcher = (source) => {
  const pattern = source.startsWith('/') ? source : `/${source}`;
  let expression = '';
  for (let i = 0; i < pattern.length;) {
    const piece = readPiece(pattern, i);
    if (!piece) throw new Error(`static-host: cannot read the headers pattern "${source}".`);
    expression += piece.expression;
    i = piece.next;
  }
  const test = new RegExp(`^${expression}$`);
  return (file) => test.test(file);
};

/**
 * Reads the piece of a pattern that starts at `i`. Returns the regular expression for it and
 * where the next piece starts, or nothing if the piece is not one `matcher` knows.
 *
 * @param {string} pattern
 * @param {number} i
 * @returns {{ expression: string, next: number } | undefined}
 */
const readPiece = (pattern, i) => {
  if (pattern.startsWith('/**/', i)) return { expression: '/(?:.*/)?', next: i + 4 };
  if (pattern.startsWith('/**', i) && i + 3 === pattern.length) {
    return { expression: '/.*', next: i + 3 };
  }
  if (pattern.startsWith('@(', i)) {
    const end = pattern.indexOf(')', i);
    if (end === -1) return undefined;
    const choices = pattern.slice(i + 2, end).split('|');
    if (choices.some((choice) => !/^[\w.-]+$/.test(choice))) return undefined;
    const escaped = choices.map((choice) => choice.replaceAll('.', String.raw`\.`));
    return { expression: `(?:${escaped.join('|')})`, next: end + 1 };
  }
  if (pattern[i] === '*' && pattern[i + 1] !== '*') return { expression: '[^/]*', next: i + 1 };
  if (/[\w/.-]/.test(pattern[i])) {
    return { expression: pattern[i] === '.' ? String.raw`\.` : pattern[i], next: i + 1 };
  }
  return undefined;
};

/**
 * The text of _headers.
 *
 * `serve` applies every rule that matches a file, and a later rule wins. Railway uses the
 * first block that matches an address and no other. So each file whose headers differ from
 * the rest gets a block of its own holding all of its headers, and the catch-all comes last.
 *
 * @param {{ headers?: { source: string, headers: { key: string, value: string }[] }[] }} config
 * @param {string[]} files paths in the output folder, each starting with a slash
 */
export function headersFile(config, files) {
  const rules = (config.headers ?? []).map((rule) => ({ ...rule, matches: matcher(rule.source) }));
  const headersFor = (file) => {
    const found = new Map();
    for (const rule of rules) {
      if (rule.matches(file)) for (const { key, value } of rule.headers) found.set(key, value);
    }
    return found;
  };
  const block = (address, headers) =>
    [address, ...[...headers].map(([key, value]) => `  ${key}: ${value}`)].join('\n');
  const same = (a, b) => a.size === b.size && [...a].every(([key, value]) => b.get(key) === value);

  // The headers every address gets, pages included.
  const everywhere = new Map();
  for (const rule of rules) {
    if (rule.source === '**') for (const { key, value } of rule.headers) everywhere.set(key, value);
  }

  const blocks = [...files]
    .sort((a, b) => a.localeCompare(b, 'en'))
    .filter((file) => !same(headersFor(file), everywhere))
    .map((file) => block(file, headersFor(file)));
  if (everywhere.size) blocks.push(block('/*', everywhere));
  return `${blocks.join('\n\n')}\n`;
}

/**
 * The text of _redirects: one "from to status" line for each redirect. An address may hold
 * named parts such as /work/:slug, which both `serve` and Railway read the same way.
 *
 * @param {{ redirects?: { source: string, destination: string, type?: number }[] }} config
 */
export function redirectsFile(config) {
  const plain = /^\/(?:[\w.-]+|:\w+)?(?:\/(?:[\w.-]+|:\w+))*$/;
  return (config.redirects ?? [])
    .map(({ source, destination, type = 301 }) => {
      if (!plain.test(source) || !plain.test(destination)) {
        throw new Error(
          `static-host: cannot write the redirect from "${source}" to "${destination}".`
        );
      }
      return `${source} ${destination} ${type}\n`;
    })
    .join('');
}
