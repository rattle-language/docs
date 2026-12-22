---
title: Core Syntax & Types
description: Rattle language core syntax - variables and mutability, primitive types, modules and imports, and the rules that differ from Rust - operators that need proofs, linear types, and panics that abort.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle syntax, rattle language syntax, rattle lang, rattle types, rattle linear types, rattle dialect, docs, documentation, types, variables
---

Rattle should feel familiar if you know Rust. Each value has a single owner, who can lend it to many readers with `&` or to one writer with `&mut`, and the language has structs, enums, pattern matching, generics, traits, closures and `async`. The difference is that Rattle asks for a proof wherever the type system can't show that code is safe.

## Two Dialects

| | Plain Rattle | Rust dialect |
| :--- | :--- | :--- |
| How to get it | A `.rt` file | `#![dialect(Rust)]`, or a `.rs` file |
| Overflow and bad indices | A proof obligation | Panic at run time |
| Floats | Operators must prove the result isn't NaN | May be NaN |
| Your types | Linear unless they implement `Drop` | Every type you declare can be dropped |
| Contracts | `requires`, `ensures` and the other clauses | Not available in a `.rs` file |

The two dialects can call each other. The rest of this page describes plain Rattle.

## Variables & Mutability

Bindings are immutable unless you write `mut`:

```rattle
let scale: u8 = 3;            // immutable binding
let mut counter: u8 = 0;      // mutable binding

counter += 1;
```

Type annotations can be omitted when the compiler can deduce the type. In plain Rattle, `+=` is one of the operators that needs a proof: the compiler has to show that `counter + 1` doesn't overflow.

## Primitive Types

| Type | Description |
| :--- | :--- |
| `i8`, `i16`, `i32`, `i64`, `i128` | Signed integers |
| `u8`, `u16`, `u32`, `u64`, `u128` | Unsigned integers |
| `isize`, `usize` | Pointer-sized integers |
| `f32`, `f64` | Floating point |
| `bool` | `true` or `false` |
| `char` | A Unicode scalar value |
| `String` | Owned, heap-allocated text |
| `&str` | Borrowed text |
| `Vec<T>` | Owned, growable sequence |
| `&[T]` | Borrowed slice |
| `Box<dyn Trait>` | Owned trait object |

`str`, `[T]` and `dyn Trait` are **not** types in Rattle. Pointers such as `&[T]` and `Box<dyn Trait>` are two-word library structs instead.

## Operators Need Proofs

Rattle doesn't check for overflows or out-of-bounds indices at run time. Each of these operators creates a proof obligation instead:

| You write | You prove |
| :--- | :--- |
| `a + b`, `a - b`, `a * b`, `-a` | It doesn't overflow. |
| `a / b`, `a % b` | `b` isn't zero and the quotient doesn't overflow. |
| `a << n`, `a >> n` | `n` isn't negative and is less than the number of bits in `a`. |
| `a[i]` | `i` is in bounds. |
| `&a[i..j]` | The range is in bounds and, for strings, falls on character boundaries. |
| `n as u8` | The number fits. |
| Arithmetic on `f32` or `f64` | The result isn't NaN. |

Use methods like `wrapping_add` if you want wrapping, and `std::num::MaybeNan<f64>` if you want to allow NaNs.

## Types Are Linear Unless They Implement `Drop`

Rattle has three kinds of types, which differ in what happens when a value goes out of scope:

- **Linear (the default)**: a value must be consumed exactly once, so letting it go out of scope is an error.
- **`Drop`**: these types are affine, like most Rust types, so a value may go out of scope. The compiler then drops it.
- **`Copy`**: a value may go out of scope too, and it can be duplicated freely.

Type parameters are also linear by default, so generic code that drops a `T` needs a `T: Drop` bound. For your own types, deriving `Drop` gives you Rust's usual behavior:

```rattle
#[derive(Drop)]
struct Pause {
    is_over: bool,
}
```

You can consume a linear value with a pattern that names all of its fields. A `match` uses up a linear enum only if each arm takes its linear fields, and a `for` loop drops its iterator, so take linear items with `while let`.

## Panics Abort

There is no unwinding. A panic kills the process with `SIGILL` without running any destructors. Most of the library's panics print a message to standard error, but `panic!` and `assert!` generally only do so in crates that use the Rust dialect.

## Modules & Imports

There is no `import` keyword. Modules are declared with `mod` and brought into scope with `use`, as in Rust:

```rattle
mod counted;

use std::sync::Mutex;
use std::thread;
```

A crate's root is `src/main.rt` or `src/lib.rt`, and `main` may also return its exit status as a `u8`. Every module has the core prelude without a `use`, including `Option::{self, None, Some}`, `Result::{self, Err, Ok}`, the `Copy`, `Drop`, `Send` and `Sync` marker traits, `Future`, and the `assert!`, `assert_eq!`, `panic!` and `matches!` macros.

## Printing

`println!` is a macro, not a function, and a function that uses it does IO, so it must be `#[unconfined]`. Crates in the Rust dialect generally default to `#[unconfined]`, so they can do IO anywhere. Plain Rattle programs that keep their contracts write through `std::io` instead, for example `io::write(1, &[10])` or a `StdoutSession`. See [`std::fs`](/reference/std-fs/) and [`std::net`](/reference/std-net/) for how that applies to files and sockets.

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`docs/GUIDE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md), [`docs/REFERENCE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/REFERENCE.md), [`library/core/src/prelude.rt`](https://github.com/anthropics/rattle/blob/main/rattle/library/core/src/prelude.rt).*
