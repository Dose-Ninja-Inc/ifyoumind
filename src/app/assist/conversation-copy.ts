/** Plain text for Angular interpolation. Evidence quotations and user input stay verbatim. */
export function plainReply(text: string): string {
  return text
    .replace(/!?\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1 ($2)')
    .replace(/\*\*([^*\n]+)\*\*|__([^_\n]+)__/g, '$1$2')
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=$|[\s).,!?;:])/g, '$1$2')
    .replace(/(^|[\s(])_([^_\n]+)_(?=$|[\s).,!?;:])/g, '$1$2')
    .replace(/\x60([^\x60\n]+)\x60/g, '$1')
    .replace(/^[ \t]{0,3}(?:#{1,6}|[-*])\s+/gm, '');
}

export function copyKey(text: string): string {
  return plainReply(text).trim().toLowerCase().replace(/[.?!]+$/, '').replace(/\s+/g, ' ');
}

/** Remove restated framing and a separate copy of the question, never paraphrase a caveat. */
export function replyParagraphs(paragraphs: string[], understood: string, question: string | null): string[] {
  const seen = new Set<string>(question ? [copyKey(question)] : []);
  const unique = paragraphs.map(plainReply).filter(paragraph => {
    const key = copyKey(paragraph);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const recap = copyKey(understood);
  const withoutRecap = unique.filter(paragraph => copyKey(paragraph) !== recap);
  return withoutRecap.length ? withoutRecap : unique;
}
