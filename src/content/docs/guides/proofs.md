---
title: Proofs, AnTT & Ghost Code
description: How Rattle proves contracts - the specs/ and proofs/ folders, goals, AnTT proof scripts, invariants and models, loop invariants, prove!, default tactics and axioms.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, rattle proofs, antt, rattle specs, rattle ghost code, loop invariant, model, api reference, rattle language documentation, syntax, lang
---

Rattle asks for a proof wherever the type system can't show that code is safe. Those proofs are written in **AnTT**, a proof assistant similar to Agda or Lean, and stored in AnTT files that the Rattle compiler checks on every build.

## A crate's folders

| Path | Holds |
| :--- | :--- |
| `src/` | The code and its contracts, in `.rt` files |
| `specs/` | Definitions that contracts cite, in AnTT |
| `proofs/` | The proofs themselves, in AnTT |
| `lemmas/` | Proofs that other crates may import (modules below `specs/Lemmas.antt`) |
| `BUILD.bazel` | A `rattle_library` or `rattle_binary` rule |

To learn what a crate promises, read its contracts, its `specs/` and any `lemmas/` they import. You need not read `proofs/`: AnTT checks them, and the build fails unless every proof checks.

## Goals and proof files

For most safe code, the compiler handles the memory reasoning itself and hands you a list of **goals** — the facts that you must prove. The build prints each open goal together with what is known at that point in the code.

The `max` function from [Functions, Contracts & Closures](/syntax/functions/) has one goal: its return value meets the `ensures`. Here is its proof from the official `separate` example, as `proofs/Lib.antt`:

```antt
from RattleGenerated.Prelude use ThisTarget
mod proofs ⦃this_target : ThisTarget⦄ where

use Rattle.a.crate.needs as needs
from std.Logic use inl, inr

pub max {𝓁} : needs.max-needs {𝓁}
max = record { returns = λ known. elim known.if-x-y.branch [ inl way ↦ grind_qf | inr way ↦ grind_qf ] }
```

- **The goals are a record type.** The compiler generates `needs.max-needs`, with one field for each of `max`'s goals. A proof is a value of that type, so proving a function is like filling in a struct.
- **What is known.** `λ known. ..` is a closure whose argument holds the facts available at that point. Here `known.if-x-y.branch` says which way the `if` went.
- **The proof.** `elim` is like `match`, with one arm per branch of the `if`. Each arm calls `grind_qf`, a tactic that searches for a proof using equalities and arithmetic.
- **Boilerplate.** Proof files start with the same first two lines, and each proof passes along `{𝓁}`. The name after `mod` is `proofs` in `Lib.antt`, and usually the file's own name elsewhere. The `a` in `Rattle.a.crate.needs` is the crate's name.

You can write `?` for any part of a proof you haven't finished, and the build will print what it needs there.

## Default tactics and `prove!`

You can set a default tactic in `proofs/Lib.antt`, which tries every goal you haven't proven yourself:

```antt
pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic
```

If several goals need the same fact, state it once in the function body with `prove!`. It never runs and is not part of the contract:

```rattle
let (left, right) = (a / 2, b / 2);
prove! { left + right < 256 };
left + right
```

This adds a goal named `prove`, and later goals can use it as `known.prove`. Inside `prove!`, `args.a` names an argument as it was on entry, and for a `&mut` variable `n`, `n.old` is what it points to now.

## Invariants and models

Types can have contracts too. An **invariant** is a fact that verified code keeps true for every value of a type; a **model** is the mathematical value that stands for it in contracts. This example is from the official guide:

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

- **The invariant.** `even` is a `ghost` field, so it only exists in proofs. Code that creates or modifies an `Even` has to prove it, and code that has an `Even` can assume it.
- **The model.** `Value` says that contracts see an `Even` as a natural number, and the next line says how to compute that number from its field (`λ n. n` is like `|n| n`). That is why `new` can simply say `result ≡ 0`.

Traits can have ghost members too, as `Score` on the [functions page](/syntax/functions/) shows.

## Loop invariants

A loop's invariant goes in `proofs/Invariants.antt`, named after the loop's variable. A loop that has to end also gets a decreasing measure. This is the reference's `count_above` example, in a crate named `spikes` whose `specs.above` counts a list's numbers that are above a limit:

```rattle
#[total]
fn count_above(readings: &[u32], limit: u32) -> usize
    ensures { result ≡ specs.above limit readings.now }
{
    let mut count = 0;
    for &x in readings {
        if x > limit {
            count += 1;
        }
    }
    count
}
```

```antt
from RattleGenerated.Prelude use ThisTarget
mod invariants ⦃this_target : ThisTarget⦄ where

from Rattle.spikes.crate.given use count_above-given
from Rattle.spikes.specs use above
from Prim.Native.Nat use ℕ, ◌+◌, ◌-◌, ◌≤◌
from native.List use length, take
from std.Path use ◌≡◌

abbrev pub count_above {𝓁} : count_above-given {𝓁, _}
count_above = record {
  loop-x = λ now. (now.count + above now.limit now.x-iterator ≡ above now.limit now.readings.now) × (now.count + length now.x-iterator ≤ length now.readings.now);
}
```

The loop is named after its variable, and `x-iterator` is the list of what is left. The first half of the invariant gives the `ensures`; the second shows that `count` doesn't overflow. This loop needs no measure. One that does has a second field, such as `loop-index-measure = λ now. length now.bytes - now.index`.

A recursive function that has to end gives a size in the same file, as `abbrev pub f-size`. That file also supplies a call's ghost arguments.

## Axioms

By default a proof can use no axiom. To allow excluded middle or choice, list it in the crate's rule:

```
rattle_library(name = "shapes", axioms = ["Prim.Axiom.lem", "Prim.Axiom.ac"])
```

`lem` is only for propositions and `ac` only for sets. Every crate above this one has to list the same axioms. Verifying a program prints each axiom's name and type.

A crate can't declare its own axioms, but it can use ones from an AnTT library through a `rattle_logic`.

## What a verified build trusts

Assuming that the trusted base is correct, every run of a verified executable:

- has no undefined behavior, for any input and any thread schedule;
- meets `main`'s contract, including never panicking if the contract says so;
- terminates if `main` is `#[total]`, no thread is starved, and Linux answers the runtime's calls. A system call may block, so a total program does no IO.

A verified program can still abort by running out of a resource, such as stack, heap or threads. The threat model says nothing about time, memory usage or side channels. Under `proved = False`, nothing is guaranteed, even of safe code.

What is trusted includes AnTT, the front end, the definitions of the logic, the x86-64/Linux model, the driver, the `rattle` executable and the build. Proofs can't contain holes or add their own axioms, and specifications can't depend on `proofs/`.

## Related

- [Functions, Contracts & Closures](/syntax/functions/) — clauses and attributes on functions
- [Attributes & Totality Marks](/guides/attributes/) — `#[total]`, `#[partial]`, `#[unconfined]`
- [Plain Rattle vs the Rust Dialect](/guides/dialects/) — starting without proofs
- [Quickstart](/guides/quickstart/) — building and `bazel run //PACKAGE:NAME.dev`

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`docs/GUIDE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md), [`docs/REFERENCE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/REFERENCE.md), [`docs/THREAT_MODEL.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md).*
