---
title: Quickstart & Installation
description: How to install the Rattle compiler toolchain or run Rattle language programs online via that.dev.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle installation, rattle quickstart, rattle lang setup, docs, syntax, language documentation
---

## Installation Options

Rattle provides both local native toolchains and cloud-hosted instant execution environments.

### Option 1: Run Instantly on that.dev (Recommended)

You do not need to install local compilers or configure LLVM toolchains to write and test Rattle:

👉 **[Launch Interactive Rattle Workspace on that.dev/learn/rattle](https://that.dev/learn/rattle)**

- Zero local footprint
- Real-time compilation and execution
- Pre-configured standard library (`std::*`)

---

### Option 2: Native Compiler CLI

Install the official Rattle toolchain via the unified installer script:

```bash
curl -fsSL https://rattle.page/install.sh | bash
```

Verify your installation:

```bash
rattle --version
# rattle-lang v0.9.4 (built for x86_64 / aarch64)
```

Create your first project:

```bash
rattle new hello_rattle
cd hello_rattle
rattle run
```
