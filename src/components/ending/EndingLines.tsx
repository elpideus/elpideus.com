/**
 * The lines of the ending, all of them, laid out once and lit by `Exposures`.
 *
 * They are for looking at. What is said out loud is written by `Ending`, one whole
 * sentence at a time, because rows cut for the eye are a mess to listen to.
 */

import type { EndingLine, LinePart } from "@/lib/content/ending";
import { FINALE_PASSES } from "@/lib/state/finale";

/** Seconds between one row of a sentence and the next. */
const ROW_STEP = 0.16;

/** Which screens a set of rows is for. */
enum Cut {
  Every = "every",
  Wide = "wide",
  Narrow = "narrow",
}

function Rows({
  rows,
  cut,
  from,
  to,
}: {
  readonly rows: readonly string[];
  readonly cut: Cut;
  readonly from: number;
  readonly to: number;
}) {
  return rows.map((row, i) => (
    <span
      key={`${cut} ${i}`}
      className="ending-row"
      data-cut={cut}
      data-from={(from + i * ROW_STEP).toFixed(2)}
      data-to={to}
    >
      {row}
    </span>
  ));
}

function Sentence({ part, line }: { readonly part: LinePart; readonly line: EndingLine }) {
  const from = line.from + part.after;
  return (
    <span className="ending-part">
      <Rows rows={part.rows} cut={part.narrowRows ? Cut.Wide : Cut.Every} from={from} to={line.to} />
      {part.narrowRows ? (
        <Rows rows={part.narrowRows} cut={Cut.Narrow} from={from} to={line.to} />
      ) : null}
    </span>
  );
}

/** The star the camera passes while a line is up. It crosses the frame, and may need the room. */
const passedDuring = ({ from, to }: EndingLine) =>
  FINALE_PASSES.find(({ at }) => at > from && at < to)?.star;

export function EndingLines({ lines }: { readonly lines: readonly EndingLine[] }) {
  return (
    <div aria-hidden="true" className="ending-lines">
      {lines.map((line) => (
        <p
          key={line.from}
          className="type-title ending-line"
          data-place={line.place}
          data-narrow-place={line.narrowPlace}
          data-passes={passedDuring(line)}
        >
          {/* The dark under the letters comes and goes with them. */}
          <span className="ending-shade" data-from={line.from} data-to={line.to} />
          {line.parts.map((part) => (
            <Sentence key={part.after} part={part} line={line} />
          ))}
        </p>
      ))}
    </div>
  );
}
