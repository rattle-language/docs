---
title: "std::fs (File System)"
description: Rattle standard library std::fs reference - read, read_to_string, write, File, OpenOptions, directories and links, with the AsPath and AsBytes traits.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, std fs, rattle file, rattle read_to_string, rattle OpenOptions, api reference, rattle language documentation, syntax, lang
---

## Module Overview

`std::fs` has files and directories. It is synchronous: there are no asynchronous file primitives. Errors are `std::io::Error`, and `io::Result<T>` is an alias for `Result<T, io::Error>`.

The free functions `read`, `read_to_string` and `write` are marked `#[partial]`, `#[never_panics]` and `#[unconfined]`, and `File::open` and `File::create` are `#[partial]` and `#[unconfined]`. Only an unconfined function can open a file.

The module's own documentation adds a limit: "Nothing is claimed, not even memory safety, once a program opens a special file such as `/proc/self/mem` or most devices."

## Functions

| Function | Signature |
| :--- | :--- |
| `read` | `fn read<P: AsPath + Drop>(path: P) -> io::Result<Vec<u8>>` |
| `read_to_string` | `fn read_to_string<P: AsPath + Drop>(path: P) -> io::Result<String>` |
| `write` | `fn write<P: AsPath + Drop, C: AsBytes + Drop>(path: P, contents: C) -> io::Result<()>` |
| `copy` | `fn copy<P: AsPath + Drop, Q: AsPath + Drop>(from: P, to: Q) -> io::Result<u64>` |
| `metadata` | `fn metadata<P: AsPath + Drop>(path: P) -> io::Result<Metadata>` |
| `read_dir` | `fn read_dir<P: AsPath + Drop>(path: P) -> io::Result<ReadDir>` |
| `create_dir` | `fn create_dir<P: AsPath + Drop>(path: P) -> io::Result<()>` |
| `create_dir_all` | `fn create_dir_all<P: AsPath + Drop>(path: P) -> io::Result<()>` |
| `remove_dir` | `fn remove_dir<P: AsPath + Drop>(path: P) -> io::Result<()>` |
| `remove_dir_all` | `fn remove_dir_all<P: AsPath + Drop>(path: P) -> io::Result<()>` |
| `remove_file` | `fn remove_file<P: AsPath + Drop>(path: P) -> io::Result<()>` |
| `rename` | `fn rename<P: AsPath + Drop, Q: AsPath + Drop>(from: P, to: Q) -> io::Result<()>` |
| `canonicalize` | `fn canonicalize<P: AsPath + Drop>(path: P) -> io::Result<PathBuf>` |
| `exists` | `fn exists<P: AsPath + Drop>(path: P) -> io::Result<bool>` |
| `hard_link` | `fn hard_link<P: AsPath + Drop, Q: AsPath + Drop>(original: P, link: Q) -> io::Result<()>` |
| `read_link` | `fn read_link<P: AsPath + Drop>(path: P) -> io::Result<PathBuf>` |
| `symlink_metadata` | `fn symlink_metadata<P: AsPath + Drop>(path: P) -> io::Result<Metadata>` |

`write` creates the file if it does not exist and truncates it. `read_to_string` fails with invalid data if the file is not valid UTF-8.

## File

| Method | Signature |
| :--- | :--- |
| `File::open` | `fn open<P: AsPath + Drop>(path: P) -> io::Result<File>` |
| `File::create` | `fn create<P: AsPath + Drop>(path: P) -> io::Result<File>` |
| `metadata` | `fn metadata(&self) -> io::Result<Metadata>` |
| `close` | `fn close(self) -> io::Result<usize>` |
| `set_len` | `fn set_len(&self, size: u64) -> io::Result<()>` |
| `set_permissions` | `fn set_permissions(&self, permissions: Permissions) -> io::Result<()>` |
| `sync_all` | `fn sync_all(&self) -> io::Result<()>` |
| `sync_data` | `fn sync_data(&self) -> io::Result<()>` |
| `lock` | `fn lock(&self) -> io::Result<()>` |
| `lock_shared` | `fn lock_shared(&self) -> io::Result<()>` |
| `try_lock` | `fn try_lock(&self) -> Result<(), TryLockError>` |
| `unlock` | `fn unlock(&self) -> io::Result<()>` |

A `File` reads and writes through the `std::io` traits `Read`, `Write` and `Seek`, with the same signatures as for [sockets](/reference/std-net/). `File::options()` returns an `OpenOptions`.

## OpenOptions

| Method | Signature |
| :--- | :--- |
| `new` | `fn new() -> OpenOptions` |
| `read` | `fn read(&mut self, read: bool) -> &mut OpenOptions` |
| `write` | `fn write(&mut self, write: bool) -> &mut OpenOptions` |
| `append` | `fn append(&mut self, append: bool) -> &mut OpenOptions` |
| `truncate` | `fn truncate(&mut self, truncate: bool) -> &mut OpenOptions` |
| `create` | `fn create(&mut self, create: bool) -> &mut OpenOptions` |
| `create_new` | `fn create_new(&mut self, create_new: bool) -> &mut OpenOptions` |
| `open` | `fn open<P: AsPath + Drop>(&self, path: P) -> io::Result<File>` |

`fs::write` is built from it:

```rattle
OpenOptions::new().write(true).create(true).truncate(true).open(path.as_ref())?.write_all(contents.as_bytes())
```

## The AsPath and AsBytes Traits

Paths and contents are generic, so one signature covers them all:

- **`AsPath`** is implemented for `&str`, `String`, `PathBuf`, `OsString`, `RefPath<'_>`, `RefOsStr<'_>`, `CowPath<'_>`, `Component<'_>`, and `&P` for any `P: AsPath`.
- **`AsBytes`** is implemented for `&[u8]`, `[u8; N]`, `&[u8; N]`, `Vec<u8>`, `&Vec<u8>`, `&str`, `String` and `&String`.

The `+ Drop` bound on the parameters is there because plain Rattle types are linear by default.

## Directories

`read_dir` returns a `ReadDir`. Each `DirEntry` has:

| Method | Signature |
| :--- | :--- |
| `file_name` | `fn file_name(&self) -> OsString` |
| `path` | `fn path(&self) -> PathBuf` |
| `metadata` | `fn metadata(&self) -> io::Result<Metadata>` |
| `file_type` | `fn file_type(&self) -> io::Result<FileType>` |

## Example

From the official [`reopen`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/reopen/src/main.rt) example, in plain Rattle. One thread drops a file while `main` opens a second, and the function's `io` clauses say what its system calls may do:

```rattle
#![never_panics]

use std::fs::File;
use std::fs::logged::Logged;
use std::io;
use std::thread;

fn run() -> io::Result<()>
    requires io { length io.old ≡ 0 }
    always io { specs.Kept specs.AllExpected io.log }
{
    let first = File::create("a")?;
    thread::spawn_detached(move || drop(first));

    let mut second = File::create("b")?;
    second.write(&[120])?;
    io::write(1, &[10])?;
    Ok(())
}
```

In the Rust dialect the same calls need no clauses:

```rattle
#![dialect(Rust)]

use std::fs;

fn load_configuration(path: &str) -> std::io::Result<String> {
    let content = fs::read_to_string(path)?;
    Ok(content)
}

fn save_report(path: &str, data: &[u8]) -> std::io::Result<()> {
    fs::write(path, data)?;
    Ok(())
}
```

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`library/std/src/fs.rt`](https://github.com/anthropics/rattle/blob/main/rattle/library/std/src/fs.rt), [`library/third_party/rust/std/src/fs`](https://github.com/anthropics/rattle/tree/main/rattle/library/third_party/rust/std/src/fs).*
