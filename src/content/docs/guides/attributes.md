---
title: Attributes & Totality Marks
description: Rattle attributes reference - #[total], #[never_panics], #[unconfined], #[partial], total_if, panics_only_if, #![total], #![never_panics], and the other attributes used on crates, functions, closures, types and fields.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, rattle attributes, rattle total, never_panics, unconfined, partial, total_if, panics_only_if, api reference, rattle language documentation, syntax, lang
---

Attributes in Rattle are mostly about what a function may do: whether it ends, whether it panics, and whether it can perform IO. The compiler checks these claims with the same proofs as the rest of the contract.

## Function marks

| Attribute | Meaning |
| :--- | :--- |
| No contract | No undefined behavior and no IO of its own. It may panic or never return. |
| `#[never_panics]` | It doesn't panic. |
| `#[total]` | It doesn't panic, and it ends if no thread is starved. A system call may block, so total code does no IO. |
| `#[unconfined]` | It may exit and do any IO, such as `println!`. |
| `#[partial]` | Cancels a crate-level `#![total]`. |

The first row has an exception: in a crate called **unconfined**, every function with no clause about IO is `#[unconfined]` even in a plain Rattle module. A crate is unconfined when its root is a `.rs` file, or has `#![dialect(Rust)]` and its `main` has no clause or is written by a macro.

A function with `#[unconfined]` can do anything, so an unconfined `main` can promise nothing, but may still have a `limited_to`.

## Crate marks

| Attribute | Meaning |
| :--- | :--- |
| `#![total]` | Every function in the crate is total by default. |
| `#![total(derives)]` | As above, but leaves out each function whose body you or a macro write; still covers the standard derives, constants and closures in statics. |
| `#![never_panics]` | Every function defaults to not panicking. |
| `#![dialect(Rust)]` | Puts a module in the [Rust dialect](/guides/dialects/). |
| `#![targets("x86_64-linux")]` | Lists the targets this crate supports; its dependencies must support them too. |

`#[partial]` opts a single function out of `#![total]`, even on `main`. For a type, `#[partial]` cancels `#![total]` for its derives.

## Conditional marks

`total_if` and `panics_only_if` replace a crate's default with a condition:

```rattle
#[total]
fn next_or_zero(n: u8) -> u8
    panics_only_if { n ≡ 255 }
{
    n + 1
}
```

| Clause | Meaning |
| :--- | :--- |
| `total_if { P }` | The function ends if `P` holds. A total caller has the goal `-ends`. |
| `panics_only_if { P }` | If it panics, `P` holds. With `⊥`, it never does. |

On a generic function, each mark assumes the same of its bounds' methods — including methods it never calls. If it calls none, write `total_if { ⊤ }` and `panics_only_if { ⊥ }` in place of the mark, so callers needn't show anything of them.

A closure keeps its crate's mark even if its function has a `panics_only_if`. To let it panic, give it its own, as in `|it| panics_only_if { ⊤ } { check(it) }`.

## What endings mean

- Ending assumes that no thread is starved.
- For an `async fn`, ending means that each poll returns, not that the future finishes.
- No contract rules out running out of stack.
- A `spec` limit can rule out the heap's abort for code that uses the `try_` methods (the `allowing/frugal` example does this).
- A constant or an array's length is computed, not proved: its calls prove no `requires` and assume no `ensures`. To have such a call checked, make it in a `const fn`.

## Other attributes

| Attribute | Where | Meaning |
| :--- | :--- | :--- |
| `#[derive(Drop, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]` | types | Derives the listed traits. Plain Rattle types are linear unless they derive `Drop`. |
| `#[derive_where(Drop)]` | types | Derives `Drop` without demanding it of every type parameter (including one in a `PhantomData`). |
| `#[track_caller]` | functions | Lets a panic report the caller's location. Used by `Expect::expect` and `Unwrap::unwrap`. |
| `#[may_dangle]` | type parameters | The function doesn't assume the borrows in that type argument last through the call. |
| `#[pin]` | fields | The field is pinned when the value is pinned. |
| `#[test]` | functions | A test; every proved build checks it unless the rule lists its module in `unproved_tests`. |
| `#[cfg(test)]` | items | The only condition a `.rt` file supports. |
| `#[lang = "option"]` | items | Internal: ties an item to a language feature. You won't write it yourself. |

## Notes

- Attributes on a function must be written before its signature; clauses (`requires`, `ensures`, `canceled`, `io` clauses) come after the signature and any `where`.
- A `.rt` file can't spell `ghost`, `requires`, `ensures` or `gen` as ordinary names; a `.rs` file can use them as identifiers.
- A crate's rule in `BUILD.bazel` can skip proofs entirely with `proved = False` (a proved crate can't depend on it) or `rattle build --unproved`.
- Marks such as `#[total]` count as contracts, so a `.rs` file can't use them: rename it to `.rt` and add `#![dialect(Rust)]`.

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`docs/REFERENCE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/REFERENCE.md), [`docs/GUIDE.md`](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md).*
