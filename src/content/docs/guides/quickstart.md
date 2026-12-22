---
title: Quickstart & Building from Source
description: How to build the Rattle compiler from source with Bazel, run the official example programs, and set up your own crate. There is no installer and no package manager.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle installation, rattle quickstart, rattle build, rattle bazel, rattle bootstrap, rattle lang setup, rattle compiler, docs, syntax, language documentation
---

Rattle has no installer script, no package manager and no prebuilt release. The only supported target is **x86-64 Linux**, and the compiler is built from source. The project is a research preview that has not been security audited, so do not use it for production or for untrusted code.

## Requirements

| | |
| :--- | :--- |
| Operating system | x86-64 Linux with AVX2 |
| Memory | 16 GiB to build and run; 32 GiB to bootstrap the compiler |
| Disk | About 10 GB |
| Tools | `gcc`, network access, and [Bazelisk](https://bazel.build/install/bazelisk) installed as `bazel` |
| For bootstrapping | [rustup](https://rustup.rs), Bash 4.4 or later, GNU coreutils 8.31 or later |

## Build the Compiler

The Rattle compiler is written in Rattle, so something else has to compile it first. The bootstrap script builds AnTT with Cargo, uses AnTT to build a first compiler, and then rebuilds the compiler with itself four times, checking that the last two builds match byte for byte.

```bash
git clone https://github.com/anthropics/rattle.git
cd rattle/rattle
(cd ../antt && rustup target add x86_64-unknown-linux-musl)
./bootstrap.sh
```

This takes four to six hours on 12 cores with 32 GiB of memory. A healthy run can be silent for an hour, and it prints a harmless note that some functions aren't compiled. The result is `build/rattle`.

## Run the Examples

From the `rattle` folder:

```bash
echo hello | bazel run //tests/programs/cat   # prove a program that copies its input, and run it
bazel test //tests/runner/stack:stack_test    # run a crate's #[test] functions
```

The first build checks the logic and standard library, which takes about 5 minutes on 12 cores. Building a crate also verifies it: the build fails unless every proof checks.

## Hello, Rattle

The easiest way to start is the Rust dialect, which you get from `#![dialect(Rust)]` or a `.rs` file. In this dialect, overflows and out-of-bounds indices panic, floats can be NaN, and every type that you declare can be dropped.

```rattle
#![dialect(Rust)]

fn main() {
    println!("Hello, Rattle!");
}
```

For comparison, the official [`tests/programs/hello`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/hello/src/main.rt) writes through `std::io` without a macro:

```rattle
#![dialect(Rust)]

use std::io::{self, Write};
use std::process::ExitCode;

fn main() -> io::Result<ExitCode> {
    let text = "hello\n";
    io::stdout().write_all(text.as_bytes())?;
    Ok(ExitCode::SUCCESS)
}
```

A proof in the dialect shows only that the program is safe. It may still panic, run forever or print the wrong answer. See [Core Syntax & Types](/syntax/core/) for what plain Rattle adds on top.

## Your Own Crate

A crate keeps its code, specifications and proofs in separate folders. Its name is defined in its Bazel file, and its root is `src/main.rt` or `src/lib.rt`.

| Path | Contents |
| :--- | :--- |
| `src/` | The code and its contracts, in `.rt` files. Code without contracts can also use `.rs` files. |
| `specs/` | The definitions that contracts use, written in AnTT |
| `proofs/` | The proofs, also written in AnTT |
| `lemmas/` | Proofs that other crates can import |
| `BUILD.bazel` | A `rattle_library` or `rattle_binary` rule |

To use Rattle from your own Bazel module, follow [`tests/outside`](https://github.com/anthropics/rattle/tree/main/rattle/tests/outside). `MODULE.bazel` points Bazel at your checkout:

```python
bazel_dep(name = "rattle")
local_path_override(
    module_name = "rattle",
    path = "/path/to/rattle/rattle",
)
```

`BUILD.bazel` declares the crate. Add `o3 = True` to a binary's rule for an optimized executable:

```python
load("@rattle//bazel:rules.bzl", "rattle_binary")

rattle_binary(
    name = "program",
    deps = ["@rattle//library/std"],
)
```

`tests/outside` also has a `.bazelrc`, which imports a `user.bazelrc` from Rattle's folder if you keep one there.

## Iterating Faster

A build verifies the whole crate again after each edit. There are a few ways to speed that up:

- **Incremental checking**: `bazel run //PACKAGE:NAME.dev` only rechecks what changed, and adding `-- --only PREFIX` narrows it to specific functions. You still need a normal build to verify the whole program.
- **Skipping proofs in a rule**: `proved = False` skips its proofs and its dependencies' proofs, and a verified crate can't depend on it.
- **Skipping proofs entirely**: `rattle build --unproved` skips all proofs, works without Bazel, and supports `--incremental` and `--watch`. Rattle makes no guarantees for these builds, and even safe code can corrupt memory.

## What Does Not Exist

- No install script, no `rattle --version` release channel, no `rattle new`, no package manager.
- No HTTP client in the standard library; `std::net` has TCP, UDP and DNS only.
- No asynchronous runtime or executor; see [async, Futures & Tasks](/reference/std-async/).

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`rattle/README.md`](https://github.com/anthropics/rattle/blob/main/rattle/README.md), [`docs/GUIDE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md).*
