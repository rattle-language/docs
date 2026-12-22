---
title: Threads, Locks & Async
description: Concurrency in the Rattle language - std::thread spawn, join and scope, levelled mutexes that rule out deadlocks, atomics, channels in the Rust dialect, and async fn with built-in pinning.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle syntax, rattle concurrency, rattle threads, rattle mutex, rattle deadlock, rattle channels, rattle async, rattle lang, language documentation, docs
---

Rattle has OS threads, locks and `async`, but no green-thread runtime. Concurrency is where proofs matter most: plain Rattle can rule out data races and deadlocks, and its threads and locks carry contracts.

## Threads

`std::thread` starts OS threads. There is no `std::async`, and `async::spawn` does not exist.

| Function | Meaning |
| :--- | :--- |
| `thread::spawn(work) -> JoinHandle<T>` | Runs `work` on a new thread. |
| `JoinHandle::join(self) -> T` | Waits for the thread and returns its result. |
| `thread::join(first, second) -> (A, B)` | Runs `first` on a new thread and `second` on this one, and waits for both. They may borrow. |
| `thread::spawn_detached(work)` | Starts a thread that nobody joins. |
| `thread::spawn_endless(work)` | Like `spawn_detached`, but counts as total even if `work` never ends. |
| `thread::scope(work) -> T` | Calls `work`, and then waits for every thread that was started in its scope. |

Unlike in Rust, `join()` doesn't need an `unwrap()`: it returns `T` directly. Dropping a `JoinHandle` detaches its thread.

The official [`counter`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/counter/src/main.rt) example uses `thread::join` with two closures that each carry their own contract:

```rattle
let (first, second) = thread::join(
    ||
        requires { specs.AreUnused atomic.now (left, atomic_left) }
        ensures { result ≡ specs.counted 50 (left, atomic_left) }
        total_if { specs.MayLock locked.now this-call.lock_limit }
    {
        count(&locked, &atomic, (left, atomic_left))
    },
    ||
        requires { specs.AreUnused atomic.now (right, atomic_right) }
        ensures { result ≡ specs.counted 50 (right, atomic_right) }
        total_if { specs.MayLock locked.now this-call.lock_limit }
    {
        count(&locked, &atomic, (right, atomic_right))
    },
);
```

And `thread::spawn` with a handle, which is joined right away:

```rattle
thread::spawn(work).join()
```

## Locks

A plain `Mutex` doesn't need any proofs, but it may deadlock. To rule this out, use a `Mutex<T, Leveled>`, which gives each lock a numeric level. You then prove that your code takes locks from the highest level to the lowest and releases every guard.

```rattle
use std::sync::{Leveled, Mutex};

let locked = Mutex::with_level(tally);
let mut guard = locked.lock();
// ...
guard.unlock();
```

`lock()` and `unlock()` don't return a `Result` in plain Rattle. Rattle only proves a program free of deadlocks if its `main` is `#[total]`, which means that it can't read or write.

Atomics are in `std::sync::atomic`:

```rattle
use std::sync::atomic::{AtomicU32, Ordering};
```

## Channels

Only the Rust dialect has `sync::mpsc`. There is no channel in plain Rattle's `std::sync`. A channel is a queue under a mutex, so even `try_send` and `try_recv` may wait briefly for another thread. It is proved safe, and only tests check what it delivers.

```rattle
use std::lang::rust::sync::mpsc;

// In a function that returns Result<_, mpsc::RecvError>:
let (sender, receiver) = mpsc::channel();
sender.send(42).ok();
let message = receiver.recv()?;
```

| Item | Signature |
| :--- | :--- |
| `mpsc::channel<T>()` | `(Sender<T>, Receiver<T>)`, unbounded |
| `mpsc::sync_channel<T>(bound)` | `(SyncSender<T>, Receiver<T>)`, bounded |
| `Sender::send`, `SyncSender::send` | `(&self, message: T) -> Result<(), SendError<T>>` |
| `SyncSender::try_send` | `(&self, message: T) -> Result<(), TrySendError<T>>` |
| `Receiver::recv` | `(&self) -> Result<T, RecvError>` |
| `Receiver::try_recv` | `(&self) -> Result<T, TryRecvError>` |
| `Receiver::recv_timeout` | `(&self, timeout: Duration) -> Result<T, RecvTimeoutError>` |
| `Receiver::iter`, `Receiver::try_iter` | Iterate over messages |

`recv_timeout` needs an unconfined function.

## async

Pinning is part of the language, so futures are polled through `&pin mut` references. An `async fn` can carry contracts, including a `canceled` clause that says what holds if the future is dropped before it is ready:

```rattle
async fn set<T: Drop>(target: &mut T, value: T)
    ensures { target.new ≡ value }
    canceled { (target.new ≡ target.old) × T-Drop.dropped value }
{
    Pause { is_over: false }.await;
    *target = value;
}
```

A future can be moved to another thread and polled there, as in the official [`migrating`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/migrating/src/main.rt) example:

```rattle
fn spawned() -> u8 {
    let future = relay(40);
    let child = thread::spawn(move || {
        let mut own = future;
        poll_once(&pin mut own) | poll_once(&pin mut own)
    });
    child.join()
}
```

Rattle ships no asynchronous runtime or executor. See [async, Futures & Tasks](/reference/std-async/) for the `Future` trait and the `std::task` interface.

## In the Rust Dialect

The dialect has its own threads and locks, at `std::lang::rust::thread` and `std::lang::rust::sync`. They have names and no levels or contracts:

- `thread::spawn(work) -> JoinHandle<T>`, where `JoinHandle::join(self) -> Result<T>`. It is always `Ok`, since a panic aborts.
- `Mutex::lock(&self) -> LockResult<MutexGuard<'_, T>>`. No lock is ever poisoned, since a panic aborts.
- `thread::scope`, whose threads may borrow from the scope itself as well as from the environment.

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`docs/GUIDE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md), [`library/std/README.md`](https://github.com/anthropics/rattle/blob/main/rattle/library/std/README.md), [`library/std/src/thread.rt`](https://github.com/anthropics/rattle/blob/main/rattle/library/std/src/thread.rt), [`library/std/src/lang/rust`](https://github.com/anthropics/rattle/tree/main/rattle/library/std/src/lang/rust).*
