---
title: "std::io (Buffers, Streams & Traits)"
description: Rattle standard library std::io reference - Read, Write, BufRead and Seek traits, stdin, stdout and stderr, BufReader, BufWriter, Cursor, PipeReader, the io::write free function, and the Error types.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, std io, rattle read, rattle write, rattle stdin, rattle stdout, BufReader, BufWriter, Seek, api reference, rattle language documentation, syntax, lang
---

## Module Overview

`std::io` has the byte streams, the traits for reading and writing, buffering adapters, pipes and the error types. Standard output is buffered by lines; standard error isn't buffered. Errors are `io::Error`, and `io::Result<T>` is an alias for `Result<T, io::Error>`.

`std::io::prelude` brings the four traits `BufRead`, `Read`, `Seek` and `Write` into scope.

## Free functions

| Function | Signature |
| :--- | :--- |
| `io::read` | `fn read(file: u32, buffer: &mut [u8]) -> result::Result<usize, Errno>` |
| `io::write` | `fn write(file: u32, bytes: &[u8]) -> result::Result<usize, Errno>` |
| `io::write_all` | `fn write_all(file: u32, bytes: &[u8]) -> Result<()>` |
| `io::copy` | copies a reader to a writer |
| `io::read_to_string` | reads a reader into a `String` |

`file` is a raw descriptor: `0` is input, `1` is output. A `write` may take only some of the bytes; `write_all` keeps going until all of them are written. `Errno` is a struct `Errno(pub u16)`.

## Types and exports

| Export | What it is |
| :--- | :--- |
| `Read`, `Write`, `BufRead`, `Seek` | The trait family |
| `DynRead`, `DynWrite`, `DynBufRead`, `DynSeek` | Their `dyn` forms |
| `BufReader`, `BufWriter`, `LineWriter` | Buffering adapters |
| `IntoInnerError`, `WriterPanicked` | Errors from taking a buffered value back |
| `Cursor` | Reads and writes over an in-memory buffer |
| `IoSlice`, `IoSliceMut` | Scatter/gather buffers, with `read_vectored` and `write_vectored` |
| `Bytes`, `Chain`, `Lines`, `Split`, `Take` | Iterator adapters over readers |
| `Stdin`, `Stdout`, `Stderr` and their `Lock` types | The standard streams |
| `StdinSession`, `StdoutSession`, `stdin_session`, `stdout_session` | Session handles |
| `PipeReader`, `PipeWriter`, `pipe` | In-process pipes |
| `Empty`, `Repeat`, `Sink`, `empty`, `repeat`, `sink` | Trivial readers and writers |
| `Error`, `Result`, `ErrorKind` | The error types |
| `IsTerminal` | Whether a stream is a terminal |
| `Received`, `receive_message`, `send_message` | Message passing over a stream |

## Read

| Method | Signature |
| :--- | :--- |
| `read` | `fn read(&mut self, buffer: &mut [u8]) -> Result<usize>` |
| `read_vectored` | `fn read_vectored(&mut self, buffers: &mut [IoSliceMut<'_>]) -> Result<usize>` |
| `read_to_end` | `fn read_to_end(&mut self, bytes: &mut Vec<u8>) -> Result<usize>` |
| `read_to_string` | `fn read_to_string(&mut self, text: &mut String) -> Result<usize>` |
| `read_exact` | `fn read_exact(&mut self, buffer: &mut [u8]) -> Result<()>` |

## Write

| Method | Signature |
| :--- | :--- |
| `write` | `fn write(&mut self, bytes: &[u8]) -> Result<usize>` |
| `flush` | `fn flush(&mut self) -> Result<()>` |
| `write_vectored` | `fn write_vectored(&mut self, buffers: &[IoSlice<'_>]) -> Result<usize>` |
| `by_ref` | `final fn by_ref(&mut self) -> &mut Self` |
| `write_all` | `fn write_all(&mut self, bytes: &[u8]) -> Result<()>` |
| `write_fmt` | `final fn write_fmt<'a, A: Drop>(&'a mut self, arguments: A) -> Result<()>` |

## BufRead and Seek

| Method | Signature |
| :--- | :--- |
| `BufRead::fill_buf` | `fn fill_buf(&mut self) -> Result<&[u8]>` |
| `BufRead::consume` | `fn consume(&mut self, count: usize)` |
| `BufRead::read_until` | `fn read_until(&mut self, delimiter: u8, bytes: &mut Vec<u8>) -> Result<usize>` |
| `BufRead::skip_until` | `fn skip_until(&mut self, delimiter: u8) -> Result<usize>` |
| `Seek::seek` | `fn seek(&mut self, position: SeekFrom) -> Result<u64>` |
| `Seek::rewind` | `fn rewind(&mut self) -> Result<()>` |
| `Seek::stream_position` | `fn stream_position(&mut self) -> Result<u64>` |

`Cursor` and files implement `Read`, `Write` and `Seek`; `BufReader`, `BufWriter` and `LineWriter` implement `Read` or `Write` around an inner reader or writer.

## Standard streams

| Item | Signature |
| :--- | :--- |
| `stdin()` | `fn stdin() -> Stdin` |
| `Stdin::lock` | `fn lock(&self) -> StdinLock<'static>` |
| `Stdin::read_line` | `fn read_line(&self, text: &mut String) -> Result<usize>` |
| `Stdin::lines` | `fn lines(self) -> Lines<StdinLock<'static>>` |
| `stdout()` | `fn stdout() -> Stdout` |
| `Stdout::lock` | `fn lock(&self) -> StdoutLock<'static>` |
| `stderr()` | `fn stderr() -> Stderr` |
| `Stderr::lock` | `fn lock(&self) -> StderrLock<'static>` |

`Stdin` implements `Read`, and `Stdout` and `Stderr` implement `Write`. Each `Write` call on a handle locks the stream; a `Lock` keeps other threads from writing (this thread still can, through any handle). A `Lock` is `!Send`.

## Printing

`print!`, `println!`, `eprint!`, `eprintln!`, `format!`, `format_args!`, `write!` and `writeln!` come from the `std` prelude, along with `dbg!`. Printing needs an unconfined function: the stream `Write` methods are marked `#[partial]`, `#[never_panics]` and `#[unconfined]`, and so is `write_pieces`.

## Example

From the official `cat` example, in plain Rattle. It copies its input to its output, and the contract allows a write to take only some bytes:

```rattle
#![never_panics]

use std::io::{self, Errno};

const INPUT: u32 = 0;
const OUTPUT: u32 = 1;

/// A write may take only some of the bytes.
fn write_all(mut bytes: &[u8]) -> Result<(), Errno>
    requires io { specs.Behind io.old bytes.now × (length bytes.now ≤ 4096) }
    always io { specs.Own specs.Copying io.log }
    ensures io { elim result [ Ok _ ↦ specs.Behind io.new [] | Err _ ↦ specs.HasFailed io.new ] }
{
    while bytes.len() > 0 {
        let written = io::write(OUTPUT, bytes)?;
        bytes = bytes.split_at(written).1;
    }
    Ok(())
}
```

In the Rust dialect the same calls take a handle:

```rattle
#![dialect(Rust)]

use std::io::{self, Read, Write};

fn echo(input: &[u8]) -> io::Result<()> {
    let mut out = io::stdout();
    out.write_all(input)?;
    out.flush()
}
```

## Notes

- `write` and `write_all` on the raw `file: u32` functions return `Result<_, Errno>`, while the trait methods return `io::Result`.
- The module documented above is proven safe; most of it has no functional contracts yet.
- For file paths, see [std::fs](/reference/std-fs/); for sockets, see [std::net](/reference/std-net/).
- `std::io` and `std::fs` both define `read` and `write`, so those names are ambiguous under globs of both.

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`library/std/src/io.rt`](https://github.com/anthropics/rattle/blob/main/rattle/library/std/src/io.rt), [`library/std/src/io`](https://github.com/anthropics/rattle/tree/main/rattle/library/std/src/io), [`tests/programs/cat`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/cat/src/main.rt).*
