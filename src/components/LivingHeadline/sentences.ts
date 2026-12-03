const ENDS = new Set(['.', '!', '?']);

/**
 * "One. Two." becomes ["One.", "Two."]. A run of marks such as "?!" ends one sentence,
 * and text after the last mark is kept as a sentence of its own.
 */
export const toSentences = (text: string): string[] => {
  const sentences: string[] = [];
  let start = 0;
  for (let index = 0; index < text.length; index++) {
    if (ENDS.has(text[index]) && !ENDS.has(text[index + 1])) {
      sentences.push(text.slice(start, index + 1).trim());
      start = index + 1;
    }
  }
  const rest = text.slice(start).trim();
  if (rest) sentences.push(rest);
  return sentences.length > 0 ? sentences : [text];
};
