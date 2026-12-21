---
title: Memory & Concurrency
description: Ownership semantics, green threads, coroutines, and data-race free concurrency syntax in Rattle language.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle syntax, concurrency, async, green threads, rattle lang, language documentation, docs
---

## Structured Concurrency

Rattle adopts structured concurrency to eliminate orphaned background tasks and data races at compile time:

```rattle
import std::async

fn parallel_worker(jobs: [Job]) -> [JobResult] {
    async::scope(fn(s) => {
        let handles = jobs.map(fn(job) => s.spawn(fn() => job.execute()))
        handles.map(fn(h) => h.join())
    })
}
```

---

## Channels & Message Passing

Safe communication across threads using typed bounded channels:

```rattle
import std::sync::mpsc

let (sender, receiver) = mpsc::channel<String>(buffer_size: 64)

async::spawn(fn() => {
    sender.send("Task completed")
})

match receiver.recv() {
    Ok(msg) => println("Received: {msg}"),
    Err(_) => eprintln("Channel closed"),
}
```

---

## Interactive Playground

👉 **[Benchmark Concurrency Online on that.dev/learn/rattle ↗](https://that.dev/learn/rattle)**
