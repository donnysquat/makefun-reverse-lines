import * as fs from "node:fs";
import * as path from "node:path";

// Reverse the lines of a file, byte for byte.
//
// Only the LF byte (0x0A) ends a line. Working on the raw buffer
// preserves every other byte exactly: UTF-8 sequences, a BOM
// (U+FEFF) anywhere including the first character, CR (0x0D) before
// an LF or alone, NUL and other control characters, and the other
// Unicode line separators. A trailing LF ends the last line and
// adds no extra empty line; a last line without an LF still counts
// and gains one in the output. An empty file gives empty output.
function reverseLines(data: Buffer): Buffer {
  const len: number = data.length;
  if (len === 0) {
    return Buffer.alloc(0);
  }
  const endsWithLf: boolean = data[len - 1] === 0x0a;

  // Start offset of every line. Buffer.indexOf scans natively, so
  // finding up to 1,000,000 lines stays fast, and no per-line Buffer
  // or list is created.
  const starts: number[] = [0];
  let pos = 0;
  for (;;) {
    const idx: number = data.indexOf(0x0a, pos);
    if (idx === -1) {
      break;
    }
    if (idx + 1 < len) {
      starts.push(idx + 1);
    }
    pos = idx + 1;
  }

  // The answer is as long as the file, or one byte longer when the
  // file has no newline at its end. Gather it in one buffer and
  // write it once.
  const out: Buffer = Buffer.alloc(len + (endsWithLf ? 0 : 1));
  let writePos = 0;
  for (let k = starts.length - 1; k >= 0; k--) {
    const start: number = starts[k];
    const end: number =
      k + 1 < starts.length ? starts[k + 1] - 1 : endsWithLf ? len - 1 : len;
    if (end > start) {
      data.copy(out, writePos, start, end);
      writePos += end - start;
    }
    out[writePos] = 0x0a;
    writePos += 1;
  }
  return out;
}

const filePath: string | undefined = process.argv[2];

if (filePath) {
  // Brief mode: the path is the first argument, the answer goes to
  // standard output.
  const answer: Buffer = reverseLines(fs.readFileSync(filePath));
  let offset = 0;
  while (offset < answer.length) {
    offset += fs.writeSync(1, answer, offset, answer.length - offset);
  }
} else {
  // Grader mode: started with no argument. Read the only .in file
  // in the input directory and write <id>.out in the output
  // directory. grade-local --driver process passes those
  // directories as MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR; on the
  // server they are /input and /output.
  const inputDir: string = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const entries: string[] = fs.readdirSync(inputDir);
  const inputName: string =
    entries.find((name: string) => name.endsWith(".in")) ?? entries[0];
  const id: string = inputName.endsWith(".in")
    ? inputName.slice(0, -3)
    : inputName;
  const answer: Buffer = reverseLines(
    fs.readFileSync(path.join(inputDir, inputName)),
  );
  fs.mkdirSync(outputDir, { recursive: true });
  // writeFileSync, so the answer is on disk before the program
  // ends; an empty answer still creates the file.
  fs.writeFileSync(path.join(outputDir, id + ".out"), answer);
}
