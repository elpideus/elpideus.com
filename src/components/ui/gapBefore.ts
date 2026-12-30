/**
 * The gap a letter leaves before itself, in ems. At the size of a title it shows: without
 * this a T and a P that start on the same line do not look as if they do.
 *
 * Accents stand over a letter and not beside it, so Î is an I and Ș is an S.
 */
export function gapBefore(title: string): number {
  const letter = title.normalize("NFD").charAt(0).toUpperCase();
  if ("AJTVWY".includes(letter)) return 0.004;
  if ("CGOQS".includes(letter)) return 0.036;
  return 0.058;
}
