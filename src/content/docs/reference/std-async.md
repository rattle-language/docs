---
title: std::async Reference
description: Standard library std::async documentation, coroutine scheduling, futures, and task runtime in Rattle.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, std async, coroutines, api reference, rattle language documentation, syntax, lang
---

## Module Overview

`std::async` implements a lightweight, work-stealing green thread executor designed for million-level concurrent connections with minimal heap allocation.

### Functions

#### `spawn`

Spawns a new concurrent green thread task, returning a `JoinHandle<T>`:

```rattle
import std::async

let handle = async::spawn(fn() => {
    // Perform intensive I/O or background calculation
    compute_analytics_block()
})

let result = handle.await()?
```

#### `sleep`

Yields the current green thread without blocking OS kernel threads:

```rattle
import std::async
import std::time::Duration

async::sleep(Duration::from_millis(150)).await()
```

---

## Interactive Playground

👉 **[Test std::async live on that.dev/learn/rattle ↗](https://that.dev/learn/rattle)**
