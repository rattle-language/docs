---
title: Control Flow & Pattern Matching
description: Control flow in the Rattle language - if expressions, match, if let, let-else, the ? operator, loops, loop invariants and the prove! statement.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle syntax, control flow, pattern matching, rattle match, rattle loops, loop invariant, rattle lang, rattle documentation, docs
---

Rattle's control flow is Rust's: `if` and `match` are expressions, `for`, `while` and `loop` are statements, and `?` propagates errors. What plain Rattle adds is that every branch has to be proved, so loops come with invariants.

## If as an Expression

The body of the official `max` example is an `if` whose value is the result:

```rattle
if x < y { y } else { x }
```

`else if` chains work as in Rust. Because `if` is an expression, a `let` can take its value:

```rattle
let status = if score >= 90 {
    "Grade A"
} else if score >= 75 {
    "Grade B"
} else {
    "Grade C"
};
```

## Pattern Matching

`match` works as in Rust, with range patterns, tuple patterns and a `_` arm for everything that is left. From the official [`grades`](https://github.com/anthropics/rattle/blob/main/rattle/tests/first_programs/grades/src/main.rt) example, which is in the Rust dialect:

```rattle
match self.average().round() as u32 {
    90..=100 => Grade::A,
    80..=89 => Grade::B,
    65..=79 => Grade::C,
    _ => Grade::F,
}
```

A `match` uses up a linear enum only if each arm takes its linear fields. That includes an arm that panics, so write `Some(_rest) => unreachable!()` rather than `Some(_) => unreachable!()`.

## if let, let-else and while let

`if let` matches one shape and ignores the rest. `let-else` binds a pattern or leaves the function early. From the official [`quadratic`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/quadratic/src/main.rt) example:

```rattle
let Some(x) = roots::root(a, b, c) else {
    return Some(1);
};
```

A `for` loop drops its iterator when it ends, so use `while let` to take items out of an iterator of linear values:

```rattle
while let Some(item) = items.next() {
    // ...
}
```

## The ? Operator

`?` returns early with the error of a `Result`, or with `None` from an `Option`. It works in plain Rattle as well as in the dialect:

```rattle
let written = io::write(OUTPUT, bytes)?;
```

## Loops

`while`, `for` and `loop` are available, with `break` to leave early. To prove something about a loop, you give it an invariant, which is a fact that holds on every iteration. To prove that a loop or recursive function terminates, you give it a measure, which is a number that always decreases. Both go in `proofs/Invariants.antt`.

The reference's full example is a function in a crate named `spikes`, whose `specs.above` counts a list's numbers that are above a limit:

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

The loop is named after its variable, `count`, and `x-iterator` is the list of what is left. The first half of the invariant gives the `ensures`, and the second shows that `count` doesn't overflow:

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

This loop needs no measure. One that does has a second field, such as `loop-index-measure = λ now. length now.bytes - now.index`.

## The prove! Statement

If several goals need the same fact, state it once in the function's body with `prove!`:

```rattle
let (left, right) = (a / 2, b / 2);
prove! { left + right < 256 };
left + right
```

This adds a goal named `prove`, and later goals can use it as `known.prove`. It never runs and isn't part of the function's contract.

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`docs/REFERENCE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/REFERENCE.md), [`tests/programs/quadratic`](https://github.com/anthropics/rattle/tree/main/rattle/tests/programs/quadratic), [`tests/first_programs/grades`](https://github.com/anthropics/rattle/tree/main/rattle/tests/first_programs/grades).*
