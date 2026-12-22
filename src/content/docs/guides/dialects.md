---
title: Plain Rattle vs the Rust Dialect
description: How the Rust dialect differs from plain Rattle - what panics and what doesn't, implicit Drop, unchecked operators, loose comparisons, unconfined defaults, and the lookup gotchas to know.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, rattle dialect, dialect Rust, rattle vs rust, rattle .rs files, loose comparisons, api reference, rattle language documentation, syntax, lang
---

Rattle has two dialects. **Plain Rattle** is the default: linear types, operators that need proofs, and contracts. The **Rust dialect** is sugar for plain Rattle that behaves much like Rust. The compiler desugars it before the borrow checker, MIR, logic and backends see it, so its programs get ordinary verdicts.

## Turning it on

- A module with `#![dialect(Rust)]` is in the dialect.
- A file whose name ends in `.rs` is in the dialect with no attribute. A `.rs` file can't hold a contract, ghost code or `#![dialect(..)]`; rename it to `.rt` and add the attribute to add one.
- A dialect module's submodules are in the dialect too, unless one says `#![dialect(Rattle)]`.
- `mod name;` finds `name.rt`, `name.rs` or `name/mod.rs`, and it's an error to have two.

## What changes

In the dialect:

- Integer overflow, division by zero, an out-of-range shift and a bad index **panic** (and a panic aborts).
- A cast between integers truncates; a cast from a float to an integer saturates.
- A float may be a NaN.
- Types are dropped with no `derive`.
- Functions with no clause about IO are `#[unconfined]` when the crate's root is in the dialect (an unconfined crate), so they can print.
- Comparisons, maps, sets, the heap and sorting use `std::lang::rust`'s `LooseOrd` and friends, which have no laws.
- `T: ?Sized`, `impl A for str`, `impl dyn A` and the like are accepted as sugar for members of the reference type.

| Setting | In the dialect | In plain Rattle |
| :--- | :--- | :--- |
| `implicit_drop` | `struct S` | `#[derive(Drop)]` |
| `implicit_unconditional` | `<F: Fn()>` | `+ Unconditional` in the bound |
| `checked_operations` | `a + b`, `a[i]` | A check that aborts before the operation |
| `lossy_casts` | `a as T` | A call that has a precondition |
| `loose_comparisons` | `Ord`, `a < b`, `HashMap`, `v.sort()` | Rattle's lawful traits and collections |
| `unconfined_by_default` | A `main` with no clause | `#[unconfined]` written on each function that does IO |

So in a dialect function no operator, cast or index leaves a goal. The exception is `j` in a receiver like `rows[i][j]`, if both index slices and the call's arguments write to `rows`. A constant or static keeps Rattle's operators and indices.

## What still needs a proof

Even in the dialect, a proof is still needed for:

- a call to a function with a `requires` (unless it asks only for a closure's precondition);
- an override of an iterator's `count`, `last`, `nth` or `nth_back`, which owes its trait's `ensures`;
- any claim that a function ends or never panics.

The dialect is proved safe, but a program there may still panic, run forever or print the wrong answer.

## Comparisons

Rattle's `PartialEq`, `Eq`, `PartialOrd`, `Ord` and `Hash` have laws. In the dialect those names mean `std::lang::rust`'s `LooseOrd` and so on, which have none and may compare two different types. To tighten a type, import the traits from `std::lang::rust::native`; derived impls are then the lawful ones. An operator still goes through the loose trait, so call `Ord::cmp` where a proof needs the answer.

`HashMap::new()` and `HashSet::new()` use a fixed seed in the dialect too, so keys that an adversary picks can make them quadratic. A server that takes such keys has to ask for `RandomState`.

## Calling between the dialects

The two dialects can call each other. A library with a plain root can keep a dialect module behind it, so confined code can still call the library:

```rattle
mod all;
pub use all::*;
```

with `#![dialect(Rust)]` inside `all.rs`. Without that indirection, an unconfined crate's functions are unconfined everywhere, and confined code can't call them.

## Could you drop the dialect?

Once a `.rs` file is renamed to `.rt` with `#![dialect(Rust)]`, you can add contracts to individual functions without touching the rest. The opposite move — taking a large `.rs` file toward plain Rattle — is gradual too: move one type or function into a small `.rt` file, and the rest is verified against it.

## Gotchas in lookup

In either dialect, a call takes the first method that fits, by Rattle's types and Rattle's library. That may not be the one you expect, and nothing warns of it yet. A verdict is about the method that runs. To be sure of one, call it through its trait, as `Trait::name(&value)`.

A few examples from the official README:

- The library's extra methods come before your trait's, such as `try_push` on a `Vec` and `close` on a `File`.
- A reference is `Drop`, so calling your own `fn drop(self)` through one finds `Drop::drop` and is refused.
- Importing `Deref` doesn't bring `DerefStr` or `DerefSlice`.
- A tuple of 13 or more fields has `Default`, `Debug`, `Hash` and the comparisons, so lookup takes an impl that needs one of them.
- `std::io` has a `read` and a `write`, so those names are ambiguous under globs of both `io` and `fs`.
- `std::vec` has unchecked functions, such as `at` and `extend_from_own`. A glob like `use std::vec::*` in a function hides your own of those names, so an unproved build can read out of bounds.

## Editions and limits

A `.rs` file gets the rules of 2024 unless `--edition` or a rule's `crate_edition` names 2015, 2018 or 2021. Name an older crate's edition, or a lock guard that is a temporary is silently released earlier.

Besides [what both dialects lack](/guides/faq/#what-is-missing), the dialect refuses a few things, such as a path like `<dyn A>::max` to a trait it can't resolve, some moves out of a `Box` or array, `mem::discriminant` of a type parameter, and dropping a linear value (Rattle's linear types stay linear).

## Related

- [Plain Rattle's default crate rules](/guides/attributes/) — the marks the dialect sets for you
- [Proofs, AnTT & Ghost Code](/guides/proofs/) — what a `.rs` file gets for free
- [Examples Tour](/guides/examples-tour/) — `loose`, `hello`, `quadratic` and other dialect examples

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`tests/dialect/README.md`](https://github.com/anthropics/rattle/blob/main/rattle/tests/dialect/README.md), [`docs/REFERENCE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/REFERENCE.md).*
