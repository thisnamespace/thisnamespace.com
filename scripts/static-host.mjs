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
  const unreadable = () => new Error(`static-host: cannot read the headers pattern "${source}".`);
  let expression = '';
  for (let i = 0; i < pattern.length;) {
    if (pattern.startsWith('/**/', i)) {
      expression += '/(?:.*/)?';
      i += 4;
    } else if (pattern.startsWith('/**', i) && i + 3 === pattern.length) {
      expression += '/.*';
      i += 3;
    } else if (pattern.startsWith('@(', i)) {
      const end = pattern.indexOf(')', i);
      const choices = pattern.slice(i + 2, end).split('|');
      if (end === -1 || choices.some((choice) => !/^[\w.-]+$/.test(choice))) throw unreadable();
      expression += `(?:${choices.map((choice) => choice.replaceAll('.', '\\.')).join('|')})`;
      i = end + 1;
    } else if (pattern[i] === '*' && pattern[i + 1] !== '*') {
      expression += '[^/]*';
      i += 1;
    } else if (/[\w/.-]/.test(pattern[i])) {
      expression += pattern[i] === '.' ? '\\.' : pattern[i];
      i += 1;
    } else {
      throw unreadable();
    }
  }
  const test = new RegExp(`^${expression}$`);
  return (file) => test.test(file);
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
    .sort()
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
