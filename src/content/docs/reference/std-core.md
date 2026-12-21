---
title: std::core Reference
description: Standard library std::core documentation, built-in types, Option, Result, and memory primitives in Rattle.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, std core, api reference, rattle language documentation, syntax, lang
---

## Module Overview

`std::core` provides foundational abstractions available to all Rattle programs without explicit imports.

### Enums

#### `Option<T>`
Represents an optional value: every `Option` is either `Some(value)` and contains a value, or `None`.

```rattle
pub enum Option<T> {
    Some(T),
    None,
}
```

#### `Result<T, E>`
Type used for returning and propagating recoverable errors.

```rattle
pub enum Result<T, E> {
    Ok(T),
    Err(E),
}
```

---

## Interactive Playground

👉 **[Test std::core live on that.dev/learn/rattle ↗](https://that.dev/learn/rattle)**
