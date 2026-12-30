/**
 * A year written so that it can change without moving: every figure has a cell of
 * its own (`.digit` in `globals.css`). Used by the year in the corner of the ending
 * and by the one a visitor turns to find their star.
 */

/** Fills a row of cells that is already there. Fewer figures leave the last cells empty. */
export function writeFigures(cells: ArrayLike<Element>, text: string): void {
  for (let place = 0; place < cells.length; place += 1) {
    const figure = text[place] ?? "";
    if (cells[place].textContent !== figure) cells[place].textContent = figure;
  }
}
