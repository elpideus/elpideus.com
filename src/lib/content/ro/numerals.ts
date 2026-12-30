/**
 * How Romanian counts: "14 ani", but "20 de ani". From twenty on there is a "de" between a
 * number and what it counts, and again wherever the last two figures are 00 or 20 to 99:
 * "101 ani", "120 de ani", "1.400 de abonați".
 */

/** Whether a number asks for "de". One with a decimal is read by its last figure, so it never does. */
function takesDe(count: number): boolean {
  if (!Number.isInteger(count)) return false;
  const last = Math.abs(count) % 100;
  return last >= 20 || (last === 0 && count !== 0);
}

/** "14 ani", "20 de ani". `written` is the number as it should stand, when digits alone will not do. */
export function counted(count: number, things: string, written: string = String(count)): string {
  return `${written} ${takesDe(count) ? "de " : ""}${things}`;
}
