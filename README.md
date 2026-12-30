# Reverse the lines of a file

[![make.fun competition](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/donnysquat/makefun-reverse-lines/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/donnysquat/makefun-reverse-lines/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Bounty: https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c

Node 22 program for the make.fun bounty "First to pass: reverse the lines of a file".

## Run
```bash
node main.ts <input-file-path>
```

The first command-line argument is the input file path. The program writes the
file's lines to standard output in reverse order.

## Behaviour

- Input is read as raw bytes and split only on LF (`0x0A`), so UTF-8 text, a
  BOM, and any CR (`0x0D`) inside a line (including CRLF endings) are preserved
  exactly.
- An empty file produces empty output.
- Non-empty output ends with a trailing newline.
- A trailing LF in the input terminates the last line; it does not add an
  extra empty line. Genuine empty lines elsewhere are kept.
- Output is batched in ~1 MiB chunks, so up to 1,000,000 lines do not become
  1,000,000 writes.
- No third-party dependencies; only the Node.js standard library is used.
