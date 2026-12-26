---
title: "core: Integers & ASCII"
description: Five plain Rattle functions that use core methods to prove bounds, byte ranges and a condition on a whole slice.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, rattle core, isqrt, max, is_ascii_digit, to_ascii_lowercase, is_ascii, contracts
---

## Using a method's contract

How large a square fits in an area of 15? A side of 3 fits, but so does 2. The second `ensures` below rules out 2 by checking that the next square is too large.

Start with a [Bazel module that points to Rattle](/guides/quickstart/#your-own-crate). In a new `numbers/` directory under the module root, create `BUILD.bazel`:

```python
load("@rattle//bazel:rules.bzl", "rattle_library")

rattle_library(name = "numbers")
```

In that directory, put all three Rattle blocks below in `src/lib.rt`. Use this [default tactic](/guides/proofs/) in `proofs/Lib.antt`:

```antt
pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic
```

From the module root, run `bazel build //numbers`. A successful build checks all five contracts.

## Integer square root and maximum

```rattle
#[total]
pub fn side(area: u64) -> u64
    ensures floor { result * result ≤ area }
    ensures ceiling { area < (result + 1) * (result + 1) }
{
    area.isqrt()
}

#[total]
pub fn larger(a: u32, b: u32) -> u32
    ensures { result ≡ max a b }
{
    a.max(b)
}
```

The products in the contract use mathematical integers. For `u64::MAX`, the next square is `2^64`. Computing it in a `u64` would overflow. In `larger`, `max a b` is the mathematical maximum, including when the inputs are equal.

## ASCII bytes

`is_ascii_digit` accepts the digit characters `0` through `9` (byte values 48 through 57). Here `×` means "and". The two sides of `↔` imply each other. For `to_ascii_lowercase`, the last two clauses cover every byte outside `A` through `Z`, including bytes above 127.

```rattle
#[total]
pub fn digit(b: u8) -> bool
    ensures { result ≡ true ↔ (48 ≤ b) × (b ≤ 57) }
{
    b.is_ascii_digit()
}

#[total]
pub fn lower(b: u8) -> u8
    ensures changed { 65 ≤ b → b ≤ 90 → result ≡ b + 32 }
    ensures before { b < 65 → result ≡ b }
    ensures after { 90 < b → result ≡ b }
{
    b.to_ascii_lowercase()
}
```

## ASCII slices

Import `IsAscii` in a `ghost` block at module scope. It describes the current contents of the slice (`text.now`). Every byte must be below 128, so an empty slice passes and a single byte of 128 fails.

```rattle
ghost { from Rattle.core.specs.Text.Str use IsAscii };

#[total]
pub fn text_ok(text: &[u8]) -> bool
    ensures { result ≡ true ↔ IsAscii text.now }
{
    text.is_ascii()
}
```

---

*Checked against `anthropics/rattle` `3237c1496` on 2026-12-26. Sources: [integers](https://github.com/anthropics/rattle/blob/3237c1496/rattle/library/core/src/num/unsigned/powers.rt#L152), [comparison](https://github.com/anthropics/rattle/blob/3237c1496/rattle/library/core/src/cmp.rt), [bytes](https://github.com/anthropics/rattle/blob/3237c1496/rattle/library/core/src/char/ascii.rt), [slices](https://github.com/anthropics/rattle/blob/3237c1496/rattle/library/core/src/slice/ascii.rt), [`IsAscii`](https://github.com/anthropics/rattle/blob/3237c1496/rattle/library/core/specs/Text/Str.antt#L61).*
