---
title: std::fs Reference
description: Standard library std::fs documentation, asynchronous file system I/O, path manipulation, and directory streaming in Rattle.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, std fs, file system, api reference, rattle language documentation, syntax, lang
---

## Module Overview

`std::fs` provides zero-cost asynchronous file system primitives, buffered readers, streaming writers, and cross-platform path manipulators.

### Functions

#### `read_to_string`

Reads an entire file into a UTF-8 allocated string.

```rattle
import std::fs

fn load_configuration(path: &str) -> Result<String, std::fs::Error> {
    let content = fs::read_to_string(path)?
    Ok(content)
}
```

#### `write`

Writes a slice of bytes completely to the target path, creating it if it does not exist.

```rattle
import std::fs

fn save_report(path: &str, data: &[u8]) -> Result<(), std::fs::Error> {
    fs::write(path, data)?
    Ok(())
}
```

---

## Interactive Playground

👉 **[Test std::fs live on that.dev/learn/rattle ↗](https://that.dev/learn/rattle)**
