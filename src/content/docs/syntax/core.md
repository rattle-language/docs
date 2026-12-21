---
title: Core Syntax & Types
description: Rattle language core syntax specifications, primitive types, immutability, variables, and memory semantics.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle syntax, rattle language syntax, rattle lang, docs, documentation, types, variables
---

## Variables & Immutability

In **Rattle**, all bindings are immutable by default. To declare a mutable variable, explicitly annotate it with `mut`:

```rattle
let name: String = "Rattle"     // Immutable binding
let mut counter: i64 = 0       // Mutable binding

counter += 1
```

Type inference allows omitting type declarations when the compiler can unambiguously deduce the concrete type:

```rattle
let max_connections = 1024     // Inferred as i64
let is_production = true       // Inferred as bool
```

---

## Primitive Types

| Type | Description | Example |
| :--- | :--- | :--- |
| `i32`, `i64` | Signed integers (32-bit, 64-bit) | `42_i64` |
| `u32`, `u64` | Unsigned integers | `100_u32` |
| `f32`, `f64` | IEEE-754 floating point | `3.14159_f64` |
| `bool` | Boolean (`true`, `false`) | `true` |
| `String` | UTF-8 heap-allocated string | `"hello rattle"` |
| `&str` | Borrowed string slice | `"static slice"` |

---

## Interactive Playground

Want to test this syntax live in your browser?

👉 **[Run Rattle Core Syntax Live on that.dev/learn/rattle ↗](https://that.dev/learn/rattle)**
