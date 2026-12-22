---
title: Rattle FAQ
description: Frequently asked questions about the Rattle programming language - what it is, whether it is production ready, how to install it, how it relates to Rust, and what is missing.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, rattle faq, what is rattle, rattle language, is rattle production ready, rattle install, rattle vs rust, api reference, rattle language documentation, syntax, lang
---

## What is Rattle?

Rattle is a Rust-like, dependently-typed programming language from Anthropic. Its goals are end-to-end verification of general-purpose programs down to the executable's bytes, fast compilation, and fast binaries (it has a verified, self-hosted O3 backend). Where the type system can't show that code is safe, Rattle asks for a proof, written in **AnTT**, a proof assistant similar to Agda or Lean.

The official repository is [`anthropics/rattle`](https://github.com/anthropics/rattle).

## Is it ready to use?

No. Rattle is a **research preview**: not maintained, not accepting contributions, and **not security audited**. Anthropic says it should not be used for deployment or for verifying untrusted or malicious code. It is Apache-2.0 licensed.

## Is there a playground, package, or installer?

No. There is no hosted playground, no install script, no package manager and no release channel. You build the compiler from source with Bazel; see the [quickstart](/guides/quickstart/).

## Where does it run?

Only x86-64 Linux (x86-64-v3, with AVX2), with no glibc. Building needs `gcc`, Bazelisk installed as `bazel`, 16 GiB of memory (32 GiB to bootstrap the compiler), about 10 GB of disk, and for bootstrapping rustup, Bash 4.4+ and GNU coreutils 8.31+.

## How is it related to Rust?

It shares Rust's ownership ideas — each value has one owner, who can lend it with `&` or `&mut`, and it has structs, enums, pattern matching, generics, traits, closures and `async`. Unlike Rust:

- Types are **linear** by default: a value must be used exactly once unless it implements `Drop` (or is `Copy`).
- Overflow, out-of-bounds indices and division by zero are **not** checked at run time. Each is a proof obligation.
- Panics **abort** with `SIGILL`; nothing unwinds and no destructor runs.
- There is no `str`, `[T]` or `dyn Trait`: pointers like `&[T]` and `Box<dyn Trait>` are two-word library structs.
- `lock()` and `join()` return values directly, not `Result`.

The **Rust dialect** (`#![dialect(Rust)]` or `.rs` files) brings back Rust-like behaviour where you don't want proofs; see [Plain Rattle vs the Rust Dialect](/guides/dialects/).

## Do I have to write proofs?

No. In the Rust dialect, the compiler proves programs safe with no contracts and no `proofs/`. A proof there only says the program is safe; it may still panic, run forever or print the wrong answer. Plain Rattle adds correctness claims on top.

## Why are there three top-level artifacts upstream?

| Folder | Contents |
| :--- | :--- |
| `rattle/` | The language: compiler, logic, standard library, examples |
| `antt/` | The proof assistant where contracts and proofs are written |
| `x86-model/` | A formal model of x86 processors and Linux processes, in Lean and AnTT |

## What is missing?

- **Language features**: no `static mut`, `union`, `repr(packed)`, `repr(C)` on enums, `asm!`, `core::arch`, `include_bytes!`, procedural macros, build scripts or package manager.
- **A full standard library**: most usual types exist, but rarer methods are missing, and it can't start a process. `os::linux` lacks `mmap`, `mprotect`, `sigaltstack` and `io_uring`.
- **Contracts for most of the library**: it is proved safe, but most of it has no functional contracts yet.
- **Verified FFI**: a foreign function's contract becomes an axiom, and no theorem covers the resulting executable.
- **Complete proof generation**: some safe code has to be proved by hand (raw pointers, some `join`s that must end), and some generated proofs don't check yet.
- **Debug information**: executables have function names but no line or unwind tables.

The full list is in the [reference](https://github.com/anthropics/rattle/blob/main/rattle/docs/REFERENCE.md#what-is-missing).

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`README.md`](https://github.com/anthropics/rattle/blob/main/README.md), [`rattle/README.md`](https://github.com/anthropics/rattle/blob/main/rattle/README.md), [`docs/REFERENCE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/REFERENCE.md).*
