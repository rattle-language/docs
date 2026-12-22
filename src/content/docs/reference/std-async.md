---
title: async, Futures & Tasks
description: Asynchronous programming in Rattle - async fn, the Future trait with poll and finish, built-in pinning with &pin mut, the canceled clause, and the core::task and std::task interfaces. There is no std::async and no executor.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, rattle async, rattle future, rattle poll, rattle pinning, rattle task, api reference, rattle language documentation, syntax, lang
---

## Module Overview

**There is no `std::async` module.** Rattle has no asynchronous runtime, no executor, and no `block_on` in its standard library. What it has is the language-level part:

- `async fn`, `async` blocks and `.await`
- the `Future` trait in `core::future`
- `Poll`, `Context` and `Waker` in `core::task`
- `std::task`, which re-exports those and adds wakers that own their task

`std::task` is described in its source as "what an executor and a future say to each other". You bring your own executor, or poll futures by hand.

## async fn

An `async fn` returns a future. It can carry contracts, including a `canceled` clause that says what holds if the future is dropped before it is ready. From the official [`later/delays`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/later/delays/src/lib.rt) example:

```rattle
async fn set<T: Drop>(target: &mut T, value: T)
    ensures { target.new ≡ value }
    canceled { (target.new ≡ target.old) × T-Drop.dropped value }
{
    Pause { is_over: false }.await;
    *target = value;
}
```

An `async` block has an `async fn`'s clauses, which name what it captures. From [`blocks`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/blocks/src/main.rt):

```rattle
run(async move
    requires { half + half < 2 ^ 8 }
    ensures { result ≡ half + half }
{
    nothing().await;
    half + half
})
```

`async` closures are more limited: they can't have clauses or lend out their captures yet.

## Pinning

Pinning is part of the language. Futures are polled through `&pin mut` references, and a field of a pinned value is also pinned if it's marked `pin`. `Pin<&mut T>` and `Pin<Box<T>>` are aliases for `&pin mut T` and `PinBox<T>`.

## The Future Trait

Abridged from `core::future`:

```rattle
pub trait Future<level m> {
    type Output;

    fn poll(&pin mut self, context: &mut Context<'_>) -> Poll<Self::Output>
        ensures advances { .. }
        ensures can_finish { .. }
        ensures waits { .. };

    fn finish(pin self)
        requires { .. };
}
```

| Item | Meaning |
| :--- | :--- |
| `poll` | Polling can take a future from `start` to `now`, with this as its latest result. One that hasn't been polled yet counts as `Pending`. |
| `finish` | Uses up a future that was ready. An `await` ends with this. |
| `reaches` | Ghost member: which results a poll can reach from a given state. |
| `finished` | Ghost member: what finishing a future shows. |
| `suspends` | Ghost member: whether the next poll is sure to be pending. |

A future that was ready may panic if it is polled again, and an `async fn`'s does.

`core::future` also exports `IntoFuture`, `DynFuture`, and the `Pending`, `PollFn` and `Ready` types with the `pending`, `poll_fn` and `ready` functions. `pending` and `poll_fn` have no contracts.

## core::task

```rattle
pub enum Poll<T> {
    Pending,
    Ready(T),
}
```

| Item | Signature |
| :--- | :--- |
| `Poll::is_ready` | `fn is_ready(&self) -> bool` |
| `Poll::is_pending` | `fn is_pending(&self) -> bool` |
| `Poll::map` | `fn map<U, F: FnOnce(T) -> U + Unconditional + Drop>(self, f: F) -> Poll<U>` |
| `Poll::map_ok` | `fn map_ok<U, F>(self, f: F) -> Poll<Result<U, E>>` |
| `Poll::map_err` | `fn map_err<U, F>(self, f: F) -> Poll<Result<T, U>>` |
| `Context::from_waker` | `fn from_waker(waker: &'a Waker) -> Context<'a>` |
| `Context::waker` | `fn waker(&self) -> &'a Waker` |
| `Waker::new` | `fn new<T: Task + Drop + Send + Sync + 'static>(task: T) -> Waker` |
| `Waker::noop` | `fn noop() -> &'static Waker` |
| `Waker::wake` | `fn wake(self)` |
| `Waker::wake_by_ref` | `fn wake_by_ref(&self)` |
| `Waker::will_wake` | `fn will_wake(&self, other: &Waker) -> bool` |
| `ready!` | Macro: gives the ready value, or returns `Poll::Pending` from the enclosing function |

## std::task

`std::task` re-exports `Context`, `Poll`, `Task`, `Waker` and `ready` from `core::task`, and adds:

| Item | Meaning |
| :--- | :--- |
| `Wake` | Trait with `fn wake(self: Arc<Self>)` and `fn wake_by_ref(self: &Arc<Self>)` |
| `RawWaker`, `RawWakerVTable`, `FromRawWaker` | The raw parts behind a waker |

A `Waker` promises nothing of its task's methods, so code that calls `Waker::wake_by_ref` can't be proved not to panic.

## Example

A hand-written future and a hand-rolled poll, from the official [`migrating`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/migrating/src/main.rt) example in plain Rattle:

```rattle
use std::cell::Cell;
use std::future::Future;
use std::task::{Context, Poll, Waker};

/// Is pending once, and then ready.
#[derive(Drop)]
struct Pause {
    is_over: bool,
}

impl Future for Pause {
    type Output = ();

    fn poll(&pin mut self, _context: &mut Context<'_>) -> Poll<()> {
        if self.is_over {
            return Poll::Ready(());
        }
        self.is_over = true;
        Poll::Pending
    }

    fn finish(pin self) {}
}

async fn relay(value: u8) -> u8 {
    let mut cell = Cell::new(0u8);
    let lent = &mut cell;
    lent.set(1);
    Pause { is_over: false }.await;
    lent.set(2);
    value
}

fn poll_once<F: Future<Output = u8>>(future: &pin mut F) -> u8 {
    match F::poll(future, &mut Context::from_waker(Waker::noop())) {
        Poll::Ready(output) => output,
        Poll::Pending => 0,
    }
}
```

## What Does Not Exist

- No `std::async`, no `async::spawn`, no `async::scope`, no `async::sleep`.
- No executor, no work-stealing scheduler, no `block_on`, no `Runtime`.
- No `JoinHandle::await()`: threads use [`thread::spawn` and `join`](/syntax/concurrency/), which are synchronous.

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`library/core/src/future.rt`](https://github.com/anthropics/rattle/blob/main/rattle/library/core/src/future.rt), [`library/core/src/task.rt`](https://github.com/anthropics/rattle/blob/main/rattle/library/core/src/task.rt), [`library/std/src/task.rt`](https://github.com/anthropics/rattle/blob/main/rattle/library/std/src/task.rt), [`docs/GUIDE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md).*
