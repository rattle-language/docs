---
title: "core: Option & Result"
description: The Option and Result enums in Rattle's core library - their definitions, derives, method signatures, and how they are brought into scope by the prelude.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, rattle core, rattle option, rattle result, api reference, rattle language documentation, syntax, lang
---

## Module Overview

There is no `std::core` module. `core` is the library that every crate gets, and `std` has `core`'s modules under the same names. The core prelude brings `Option::{self, None, Some}` and `Result::{self, Err, Ok}` into every module, so most code never needs a `use` for them.

## Enums

### `Option<T>`

An `Option` is either `None` or `Some(T)`. Note the order of the variants in the definition, `None` first:

```rattle
#[lang = "option"]
#[derive(Clone, Copy, Drop, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub enum Option<T> {
    None,
    Some(T),
}
```

### `Result<T, E>`

`Result` is used for returning and propagating recoverable errors:

```rattle
#[lang = "result"]
#[derive(Clone, Copy, Drop, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub enum Result<T, E> {
    Ok(T),
    Err(E),
}
```

Both derive `Drop`, which matters in plain Rattle: types are linear unless they implement `Drop`, and a `match` uses up a linear enum only if each arm takes its linear fields.

## Option Methods

| Method | Signature |
| :--- | :--- |
| `is_some` | `const fn is_some(&self) -> bool` |
| `is_none` | `const fn is_none(&self) -> bool` |
| `as_ref` | `const fn as_ref(&self) -> Option<&T>` |
| `as_mut` | `const fn as_mut(&mut self) -> Option<&mut T>` |
| `unwrap` | `const fn unwrap(self) -> T` |
| `unwrap_or` | `fn unwrap_or(self, default: T) -> T` |
| `unwrap_or_else` | `fn unwrap_or_else<F: FnOnce() -> T + Drop>(self, f: F) -> T` |
| `unwrap_or_default` | `fn unwrap_or_default(self) -> T` |
| `map` | `fn map<U, F: FnOnce(T) -> U + Drop>(self, f: F) -> Option<U>` |
| `map_or` | `fn map_or<U: Drop, F: FnOnce(T) -> U + Drop>(self, default: U, f: F) -> U` |
| `map_or_else` | `fn map_or_else<U, D, F>(self, default: D, f: F) -> U` |
| `and_then` | `fn and_then<U, F: FnOnce(T) -> Option<U> + Drop>(self, f: F) -> Option<U>` |
| `or_else` | `fn or_else<F: FnOnce() -> Option<T> + Drop>(self, f: F) -> Option<T>` |
| `and` | `fn and<U: Drop>(self, other: Option<U>) -> Option<U>` |
| `or` | `fn or(self, other: Option<T>) -> Option<T>` |
| `filter` | `fn filter<F: FnOnce(T) -> bool + Drop>(self, keep: F) -> Option<T>` |
| `is_some_and` | `fn is_some_and<F: FnOnce(T) -> bool + Drop>(self, f: F) -> bool` |
| `is_none_or` | `fn is_none_or<F: FnOnce(T) -> bool + Drop>(self, f: F) -> bool` |
| `inspect` | `fn inspect<F: FnOnce(&T) + Drop>(self, f: F) -> Option<T>` |
| `ok_or` | `fn ok_or<E: Drop>(self, error: E) -> Result<T, E>` |
| `ok_or_else` | `fn ok_or_else<E, F: FnOnce() -> E + Drop>(self, f: F) -> Result<T, E>` |
| `replace` | `fn replace(&mut self, value: T) -> Option<T>` |
| `take` | `const fn take(&mut self) -> Option<T>` |
| `get_or_insert_with` | `fn get_or_insert_with<F: FnOnce() -> T + Drop>(&mut self, f: F) -> &mut T` |
| `copied` | `fn copied(self) -> Option<T>` |
| `cloned` | `fn cloned(self) -> Option<T>` |
| `flatten` | `fn flatten(self) -> Option<T>` |

## Result Methods

| Method | Signature |
| :--- | :--- |
| `is_ok` | `const fn is_ok(&self) -> bool` |
| `is_err` | `const fn is_err(&self) -> bool` |
| `as_ref` | `fn as_ref(&self) -> Result<&T, &E>` |
| `as_mut` | `fn as_mut(&mut self) -> Result<&mut T, &E>` |
| `ok` | `fn ok(self) -> Option<T>` |
| `err` | `fn err(self) -> Option<E>` |
| `unwrap_or` | `fn unwrap_or(self, default: T) -> T` |
| `unwrap_or_else` | `fn unwrap_or_else<F: FnOnce(E) -> T + Drop>(self, f: F) -> T` |
| `unwrap_or_default` | `fn unwrap_or_default(self) -> T` |
| `map` | `fn map<U, F: FnOnce(T) -> U + Drop>(self, f: F) -> Result<U, E>` |
| `map_err` | `fn map_err<U, F: FnOnce(E) -> U + Drop>(self, f: F) -> Result<T, U>` |
| `map_or` | `fn map_or<U: Drop, F: FnOnce(T) -> U + Drop>(self, default: U, f: F) -> U` |
| `map_or_else` | `fn map_or_else<U, D, F>(self, default: D, f: F) -> U` |
| `and_then` | `fn and_then<U, F: FnOnce(T) -> Result<U, E> + Drop>(self, f: F) -> Result<U, E>` |
| `or_else` | `fn or_else<U, F: FnOnce(E) -> Result<T, U> + Drop>(self, f: F) -> Result<T, U>` |
| `and` | `fn and<U: Drop>(self, other: Result<U, E>) -> Result<U, E>` |
| `or` | `fn or(self, other: Result<T, U>) -> Result<T, U>` |
| `is_ok_and` | `fn is_ok_and<F: FnOnce(T) -> bool + Drop>(self, f: F) -> bool` |
| `is_err_and` | `fn is_err_and<F: FnOnce(E) -> bool + Drop>(self, f: F) -> bool` |
| `inspect` | `fn inspect<F: FnOnce(&T) + Drop>(self, f: F) -> Result<T, E>` |
| `inspect_err` | `fn inspect_err<F: FnOnce(&E) + Drop>(self, f: F) -> Result<T, E>` |
| `copied` | `fn copied(self) -> Result<T, E>` |
| `cloned` | `fn cloned(self) -> Result<T, E>` |
| `transpose` | `fn transpose(self) -> Option<Result<T, E>>` |
| `flatten` | `fn flatten(self) -> Result<T, E>` |

## Examples

A `Result` in a contract, from the official [`text`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/text/src/main.rt) example in plain Rattle:

```rattle
use std::num::ParseIntError;

fn again(n: u32) -> Result<u32, ParseIntError>
    ensures { result ≡ Ok n }
{
    n.to_string().as_str().parse::<u32>()
}
```

An `Option` from a `String`, from the same file:

```rattle
fn push_and_pop(text: &mut String, c: char) -> Option<char>
    ensures { (result ≡ Some c) × (text.new ≡ text.old) }
{
    text.push(c);
    text.pop()
}
```

The `?` operator returns early with the error of a `Result`, or with `None` from an `Option`:

```rattle
let (name, rest) = line.split_once(':')?;
```

## Notes

- `unwrap` and `expect` panic when the value is missing. A panic aborts the process, and `expect` and `unwrap` show a value only in an unconfined crate.
- The closure bounds are part of the signatures: a closure passed to `map` or `and_then` has to be `Drop`, since plain Rattle types are linear by default.
- `Result` implements the `Expect`, `ExpectErr`, `Unwrap` and `UnwrapErr` traits from the prelude, and `Option` implements `Expect`. They are traits, so that an unconfined crate's prelude can replace them with ones that print. `Option::unwrap` is an inherent method.

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`library/core/src/option.rt`](https://github.com/anthropics/rattle/blob/main/rattle/library/core/src/option.rt), [`library/core/src/result.rt`](https://github.com/anthropics/rattle/blob/main/rattle/library/core/src/result.rt), [`library/core/src/prelude.rt`](https://github.com/anthropics/rattle/blob/main/rattle/library/core/src/prelude.rt).*
