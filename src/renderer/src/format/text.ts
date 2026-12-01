const listFormat = new Intl.ListFormat("en", { type: "conjunction" });

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}

export function listWords(words: readonly string[]): string {
  return listFormat.format(words);
}
