export type OutputStream = "stdout" | "stderr";
export type OutputChunk = { stream: OutputStream; text: string };

/**
 * Keeps program output within a character and line budget. Once the budget is spent, further
 * output is dropped and `truncated` is set; `push` then returns false so the caller can stop the run.
 */
export class OutputBuffer {
  readonly chunks: OutputChunk[] = [];
  truncated = false;
  #chars = 0;
  #lines = 0;
  readonly #maxChars: number;
  readonly #maxLines: number;

  constructor(maxChars: number, maxLines: number) {
    this.#maxChars = maxChars;
    this.#maxLines = maxLines;
  }

  get size() {
    return this.#chars;
  }

  push(stream: OutputStream, text: string): boolean {
    if (this.truncated) return false;
    let kept = "";
    for (const char of text) {
      if (this.#chars + char.length > this.#maxChars || this.#lines >= this.#maxLines) {
        this.truncated = true;
        break;
      }
      kept += char;
      this.#chars += char.length;
      if (char === "\n") this.#lines++;
    }
    if (kept) {
      const last = this.chunks.at(-1);
      if (last && last.stream === stream) last.text += kept;
      else this.chunks.push({ stream, text: kept });
    }
    return !this.truncated;
  }

  text() {
    return this.chunks.map((chunk) => chunk.text).join("");
  }
}

/**
 * Pyodide tracebacks start with frames from its own loader. Keep the learner's frames
 * (`main.py`) and the final exception line so the message points at their code.
 */
export function learnerTraceback(message: string, maxChars = 4_000) {
  const lines = message.replace(/\r\n?/g, "\n").trimEnd().split("\n");
  const first = lines.findIndex((line) => line.includes('File "main.py"'));
  const kept =
    first === -1 ? lines.slice(-1) : ["Traceback (most recent call last):", ...lines.slice(first)];
  const text = kept.join("\n");
  return text.length > maxChars ? "…" + text.slice(-maxChars) : text;
}

/** Last line of a traceback, for example `ZeroDivisionError: division by zero`. */
export function exceptionLine(traceback: string) {
  return traceback.trimEnd().split("\n").at(-1) ?? "";
}
