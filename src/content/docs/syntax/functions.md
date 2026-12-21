---
title: Functions & Closures
description: Function signatures, return types, higher-order functions, and closures in Rattle language.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle syntax, functions, closures, rattle lang, rattle language, docs, documentation
---

## Function Definitions

Functions are declared with the `fn` keyword. Parameters require explicit type annotations, and the return type follows `->`:

```rattle
fn calculate_hash(data: &str, salt: u64) -> u64 {
    let mut hash = salt
    for byte in data.bytes() {
        hash = (hash * 31) ^ (byte as u64)
    }
    hash
}
```

---

## Closures & Higher-Order Functions

Closures can capture their enclosing environment and be passed as arguments:

```rattle
let multiplier = 5
let scale = fn(x: i64) => x * multiplier

let items = [1, 2, 3, 4]
let scaled_items = items.map(scale)
```

---

## Interactive Playground

👉 **[Test Functions & Closures in that.dev/learn/rattle ↗](https://that.dev/learn/rattle)**
