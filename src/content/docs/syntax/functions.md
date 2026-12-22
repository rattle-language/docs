---
title: Functions, Contracts & Closures
description: Function definitions, contracts and proofs in the Rattle language - requires and ensures clauses, the total and never_panics attributes, AnTT specifications, closures with contracts, and type invariants.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle syntax, rattle functions, rattle contracts, rattle requires, rattle ensures, rattle closures, antt, rattle proof, rattle lang, docs
---

Functions are declared with `fn`, parameters need type annotations, and the return type follows `->`. What sets Rattle apart is that a function can carry a contract: what it assumes, and what it guarantees.

## Function Definitions

```rattle
fn normalize(word: &str) -> String {
    word.chars()
        .filter(|c| c.is_alphabetic())
        .collect::<String>()
        .to_lowercase()
}
```

That function is from the official [`word_frequency`](https://github.com/anthropics/rattle/blob/main/rattle/tests/first_programs/word_frequency/src/main.rt) example, which is in the Rust dialect. Rattle proves it safe without any contracts or handwritten proofs. The proof says only that the program is safe; it may still panic, run forever or print the wrong answer.

## Contracts

A contract states what a function assumes and what it guarantees:

```rattle
#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}
```

The text within a clause's braces is an AnTT proposition, and it never runs. The compiler puts the following names in scope for each clause:

- **Arguments**: each of the function's parameters is available under its own name.
- **The return value**: an `ensures` clause calls it `result`.
- **Your specifications**: `specs` is the crate's own AnTT library, from its `specs/` folder. Clauses can't call Rattle functions, so this is where you define the vocabulary for your contracts.
- **Your types and constants**: `types` has the AnTT definitions that the compiler generates for them, such as `types.LIMIT`.

Clauses work with mathematical values, so a `u8` is a natural number and a `Vec` is a list. `≡` is equality, `×` is "and", `⊎` is "or" and `→` is "implies". Signed integers have type `ℤ` and their own operators, as in `x <ℤ pos 100`.

A function's contract is made up of the following clauses and attributes:

| Syntax | Meaning |
| :--- | :--- |
| No contract | The function has no undefined behavior and does no IO except through its arguments or a static, but it may panic or never return. |
| `requires { P }` | Each verified caller must prove `P`. Nothing checks it at run time. |
| `ensures { Q }` | `Q` holds if the function returns. |
| `#[never_panics]` | The function doesn't panic. |
| `#[total]` | The function doesn't panic, and it terminates if no thread is starved. A system call may block, so total code does no IO. |
| `#[unconfined]` | The function may exit and do any IO, such as `println!`. |

You can set a default for the whole crate with `#![total]` or `#![never_panics]`, and `#[partial]` opts a function out of `#![total]`. Crates in the Rust dialect generally default to `#[unconfined]`, so they can do IO anywhere. A `main` that uses `println!` has to be unconfined, so it can't be total or have an `ensures`.

Two more clauses state the conditions under which a function ends or panics. `total_if { P }` says that it ends if `P` holds, and `panics_only_if { P }` says that if it panics, `P` holds. With `⊥` it never does.

## Specifications

Here is `larger`, from the crate's `specs/Lib.antt`. AnTT applies functions without parentheses, so `specs.larger x y` is like `specs::larger(x, y)`:

```antt
from Prim.Native.Nat use ℕ
from native.Bool use ltb
from std.Bool use cond

abbrev pub larger : ℕ → ℕ → ℕ
larger x y = cond (ltb x y) y x
```

The first line after the imports says that `larger` takes two natural numbers (`ℕ`) and returns one, and the second defines it as `if x < y { y } else { x }`. `abbrev` lets proofs see through the name to its definition.

## Proofs

For most safe code, the compiler handles the reasoning about memory and leaves you a list of goals: the facts that it needs you to prove. The `max` function has one goal, that its return value meets the `ensures`, and here is its proof in `proofs/Lib.antt`:

```antt
from RattleGenerated.Prelude use ThisTarget
mod proofs ⦃this_target : ThisTarget⦄ where

use Rattle.a.crate.needs as needs
from std.Logic use inl, inr

pub max {𝓁} : needs.max-needs {𝓁}
max = record { returns = λ known. elim known.if-x-y.branch [ inl way ↦ grind_qf | inr way ↦ grind_qf ] }
```

- **The goals**: the compiler generates a record type, `needs.max-needs`, with one field for each of `max`'s goals. A proof is a value of this type, so proving a function is like filling in a struct.
- **What is known**: `λ known. ..` is a closure, and its argument holds the facts that you can use. Here, `known.if-x-y.branch` says which way the `if` went.
- **The proof**: `elim` is like `match`, with one arm for each branch of the `if`. Each arm calls `grind_qf`, a tactic that searches for a proof using equalities and arithmetic.

You can write `?` for any part of a proof that you haven't finished, and the build will print what it needs there. You can also set a default tactic that tries every goal you haven't proven yourself.

## References in Contracts

References need a way to talk about change. For a `&`, `x.now` is the value that it points to. For a `&mut`, `x.old` is the value before the call and `x.new` is the value when the borrow ends. So this contract says that the new vector is the old one with `value` appended:

```rattle
pub fn push(&mut self, value: T)
    ensures { self.new ≡ self.old ++ [ value ] }
```

## Closures

Closures use `|args|` syntax, not `fn(x) => ...`, and they have contracts too. A closure's clauses follow its result's type, and its body is then a block:

```rattle
let next = |n: u8| -> u8
    requires { n < 9 }
    ensures { result ≡ n + 1 }
{ n + 1 };
```

Calling an `F: Fn(u8)` means proving its `requires`. Add an `F: Unconditional` bound to only accept closures that can always be called. A closure keeps its function's mark even if that function has a `panics_only_if`; to let it panic, give it its own:

```rattle
|it| panics_only_if { ⊤ } { check(it) }
```

## Traits and Type Invariants

Traits can have ghost members, which exist only in proofs. From [`tests/programs/separate/a/src/lib.rt`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/separate/a/src/lib.rt):

```rattle
pub trait Score {
    ghost value: { Self → ℕ };

    fn score(&self) -> u8
        ensures { result ≡ value self.now };
}
```

Types can have contracts too. An invariant is a fact that verified code keeps true for every value of a type, and a model is the mathematical value that stands for it in contracts:

```rattle
use std::marker::Model;

#[derive(Drop)]
pub struct Even {
    n: u8,
    ghost even: { n % 2 ≡ 0 },
}

impl Model for Even {
    ghost Value = { ℕ };
    ghost Even = { λ n. n };
}

impl Even {
    #[total]
    pub fn new() -> Even
        ensures { result ≡ 0 }
    {
        Even { n: 0 }
    }
}
```

`even` is a ghost field, so code that creates or modifies an `Even` has to prove it, and any code that has an `Even` can assume it. `Value` says that contracts see an `Even` as a natural number.

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`docs/GUIDE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md), [`docs/REFERENCE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/REFERENCE.md), [`tests/programs/separate/a`](https://github.com/anthropics/rattle/tree/main/rattle/tests/programs/separate/a).*
