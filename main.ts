import * as fs from "node:fs";

const filePath: string | undefined = process.argv[2];
if (!filePath) {
  process.exit(1);
}

const data: Buffer = fs.readFileSync(filePath);

if (data.length === 0) {
  process.exit(0);
}

// Split on the LF byte (0x0A) only. Working on the raw buffer preserves
// every other byte exactly: UTF-8 sequences, a BOM, and any CR (0x0D)
// inside a line or before the LF of a CRLF ending.
const lines: Buffer[] = [];
let start = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 0x0a) {
    lines.push(data.subarray(start, i));
    start = i + 1;
  }
}
// A trailing LF terminates the last line; it does not add an extra empty
// line. Only push the remainder when the file does not end with LF.
if (start < data.length) {
  lines.push(data.subarray(start));
}

const LF: Buffer = Buffer.from("\n");
const chunks: Buffer[] = [];
let chunkBytes = 0;

function flush(): void {
  if (chunks.length > 0) {
    process.stdout.write(Buffer.concat(chunks, chunkBytes));
    chunks.length = 0;
    chunkBytes = 0;
  }
}

for (let i = lines.length - 1; i >= 0; i--) {
  chunks.push(lines[i], LF);
  chunkBytes += lines[i].length + 1;
  // Batch output so up to 1,000,000 lines don't become 1,000,000 writes.
  if (chunkBytes >= 1024 * 1024) {
    flush();
  }
}
flush();
