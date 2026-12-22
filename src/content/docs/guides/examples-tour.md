---
title: Tour of the Official Example Programs
description: A map of the official Rattle example programs - 26 small dialect programs in tests/first_programs and 65 contract-carrying programs in tests/programs, with what each demonstrates.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, rattle examples, tests programs, first programs, rattle cat, rattle counter, rattle quadratic, api reference, rattle language documentation, syntax, lang
---

The official repository ships two sets of programs. Reading them is a quick way to see Rattle in practice: each is ordinary source, and most of the `tests/programs` entries have variants that must **not** prove.

## Where they live

| Folder | Count | What it is |
| :--- | :--- | :--- |
| `rattle/tests/first_programs/` | 26 | Ordinary programs, one edit each: a `#![dialect(Rust)]` first line |
| `rattle/tests/programs/` | 65 | Full programs, each with a claim in `main`'s contract |

The local checkout lives at `.upstream/rattle-repo/` (see the project README). Run one from the `rattle/rattle` folder:

```bash
echo hello | bazel run //tests/programs/cat
```

## `tests/first_programs`: 26 small programs

All but the first line are ordinary Rust-like code, and each gets a verdict with no contract and no proof by hand. The verdict says only that the program is safe: it may panic, run forever or print anything. Six end in a panic: `bowling_night`, `dungeon_crawl`, `grocery_receipt`, `matrix_product`, `meter_ring_buffer` and `weekly_timesheet`.

| Program | What it prints or does |
| :--- | :--- |
| `bank` | Account transfers, balances and a transfer error |
| `bowling_night` | A bowling score card, frames and totals |
| `dungeon_crawl` | Turns: hits, potions, equipment, gold |
| `fraction_arithmetic` | Fraction arithmetic and comparison with `6/8` |
| `game_of_life` | Conway's Game of Life, a glider returning home |
| `generic_search_tree` | A generic search tree |
| `grades` | A grade table with averages and an honor roll |
| `grocery_receipt` | An itemised receipt with tax |
| `library_loans` | Loan due-day checks and a title search |
| `life` | Another Life variant that returns to its start |
| `lunar_lander` | A lander simulation, pilots compared |
| `matrix_product` | Matrix multiplication and a symmetry check |
| `maze` | Grid maze with a shortest path |
| `maze_solver` | Solving a maze, or reporting no way out |
| `meter_ring_buffer` | A ring buffer over readings |
| `prime_explorer` | Prime numbers |
| `rpn` | Reverse-polish calculator |
| `search_tree` | A search tree |
| `sequences` | Number sequences |
| `settings_parser` | Parsing key/value settings |
| `shape_report` | A table of shapes, areas and perimeters |
| `shapes` | A shape list and its total area |
| `tic_tac_toe` | Games with move validation errors |
| `todo` | A task list |
| `weekly_timesheet` | Shifts and pay per week |
| `word_frequency` | Word, sentence and frequency counts |

## `tests/programs`: 65 full programs

Each has a claim in `main`'s contract, and many spell it out in `proofs/Guarantee.antt`. The official table's highlights:

| Folder | What it shows |
| :--- | :--- |
| `hello` | Prints a line in the dialect |
| `quadratic` | Floats that never give a NaN, and a `MaybeNan`'s bits |
| `quadratic/solve` | The same formula for input coefficients up to 2^500 |
| `vec` | Unsafe code, generics compiled once, a returned `&mut`, termination |
| `counter`, `dekker` | Starting and joining threads, atomics, a `Mutex` |
| `mutex` | A `Mutex` with no level and no clauses |
| `endless` | A total function that starts a thread which never ends |
| `queue` | A `&mut` inside a `dyn` closure behind a lock |
| `assuming` | Calling C, whose contracts become axioms |
| `importing` | A claim through an import that gives its module terms |
| `cat` | A contract about IO, for a run that may never end |
| `inputs/echo`, `inputs/variable` | Claims about arguments and the environment |
| `cp` | A claim about two files |
| `linux/others`, `linux/unclaimed`, `linux/exists` | Raw system calls and their claims |
| `linux/sockets`, `linux/options`, `linux/tcp` | Sockets by raw calls over the loopback |
| `reopen` | One thread drops a file while another opens a second |
| `replace`, `replace/durable` | Renaming a file into place after writing and closing it |
| `save`, `head`, `printers`, `ended` | File and output claims |
| `cancel` | `async`, a borrow across an `await`, pinning, cancellation |
| `allocator`, `bare`, `chosen`, `noting` | Global allocators and threads that allocate |
| `text` | Showing and parsing integers, UTF-8 text |
| `boxes` | `Allocator` by hand and through `Box<T, A>` |
| `separate` | Pipelined proofs that stop early |
| `reports` | A panic prints under a claim of no IO |
| `blocks`, `migrating`, `later` | `async` blocks with clauses, futures moving between threads, generic `async fn`s |
| `linear`, `cells`, `orders`, `shapes` | Linear items, `Cell` writes, named impls, `dyn` methods returning `Self` |
| `by_hand` | The worked proofs from the "A proof by hand" doc |
| `set`, `feeding`, `families`, `lending`, `tied`, `writers` | Search-tree invariants, ghost members, GATs, associated-type lifetimes |

`variants.sh` checks that each program's must-not-prove variants fail for their own reason, and usually that a harmless edit still proves.

## Reading order

1. `first_programs/grades` and `first_programs/todo` — everyday Rust-dialect code.
2. `programs/hello` and `programs/text` — dialect plus contracts.
3. `programs/cat` and `programs/counter` — IO and thread contracts, with `proofs/` to browse.
4. `programs/quadratic` — floats and proofs about them.
5. `programs/by_hand` — proof scripts in separation logic.

The upstream [`tests/programs/README.md`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/README.md) has a one-line claim for every folder, including what each must not prove.

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`tests/programs/README.md`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/README.md), [`tests/first_programs/README.md`](https://github.com/anthropics/rattle/blob/main/rattle/tests/first_programs/README.md), and the programs themselves.*
