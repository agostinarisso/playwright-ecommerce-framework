/** Parses the price format of the application, for example "Rs. 1500". */
export function parsePrice(text: string): number {
  const match = /^Rs\.\s*(\d+)$/.exec(text.trim());

  if (!match) {
    throw new Error(`Unexpected price format: "${text}"`);
  }
  return Number(match[1]);
}
