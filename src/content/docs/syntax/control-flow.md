---
title: Control Flow & Pattern Matching
description: Control flow, if expressions, loops, and pattern matching syntax in Rattle language.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle syntax, control flow, pattern matching, rattle lang, rattle documentation, docs
---

## If as an Expression

In **Rattle**, `if-else` blocks are expressions that evaluate to a value:

```rattle
let status = if score >= 90 {
    "Grade A"
} else if score >= 75 {
    "Grade B"
} else {
    "Grade C"
}
```

---

## Exhaustive Pattern Matching

Pattern matching via `match` guarantees full compile-time exhaustiveness:

```rattle
match response.status_code {
    200 => println("OK"),
    400..=499 => eprintln("Client Error"),
    500..=599 => eprintln("Server Error"),
    _ => println("Unknown Status"),
}
```

---

## Interactive Tutorial

👉 **[Practice Pattern Matching Interactively on that.dev/learn/rattle ↗](https://that.dev/learn/rattle)**
