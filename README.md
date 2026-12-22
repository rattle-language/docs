# Rattle Docs (`rattle.page`)

> Community-driven, interactive API documentation, language syntax specifications, and practical recipes for the Rattle programming language.

🌐 **Website**: [https://rattle.page](https://rattle.page)  
📦 **Upstream compiler (official)**: [https://github.com/anthropics/rattle](https://github.com/anthropics/rattle)

---

## 🎯 Architecture & Mission

This repository contains the full static site generator source code for **[rattle.page](https://rattle.page)**, powered by [Astro](https://astro.build) and [Starlight](https://starlight.astro.build).

- **`rattle.page`**: Dedicated to fast, lightweight, and searchable API references, syntax specs, standard library recipes, and idioms. Rattle is in a research preview: it is not maintained, does not accept contributions, and has not been security audited. There is no hosted sandbox or playground.

---

## 🛠️ Project Structure

```text
├── public/               # Static assets & favicons (robots.txt, favicon.svg)
├── src/
│   ├── assets/           # Bundled images & graphics
│   ├── content/docs/     # Markdown/MDX documentation pages
│   │   ├── guides/       # Quickstart, proofs, dialects, FAQ, example tours
│   │   ├── syntax/       # Language specifications & syntax rules
│   │   └── reference/    # Standard library API docs (std::*, core::*)
│   └── styles/           # Custom brand theme & typography
├── astro.config.mjs      # Astro + Starlight configuration, sidebar schema, sitemap hook
├── wrangler.toml         # Cloudflare Workers / Static Asset deployment config
└── package.json          # Project dependencies & build scripts
```

`.upstream/` (git-ignored, not deployed) holds a local checkout of the official compiler repository and its documentation, used as the source of truth when editing pages. See [Reference Material](#-reference-material-official-upstream).

---

## 🚀 Local Development

### Prerequisites

- Node.js `v18.0.0` or higher
- npm or pnpm

### Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/rattle-language/docs.git
   cd docs
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start local dev server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:4321` in your browser.

4. **Build production static assets:**
   ```bash
   npm run build
   ```

---

## 🤝 Contributing

We welcome community contributions! Whether it is adding practical code recipes, fixing typos, or translating documentation:

1. Fork the repo and create your branch: `git checkout -b doc/add-feature-example`
2. Make your edits in `src/content/docs/`
3. Verify changes with `npm run build`
4. Submit a Pull Request

---

## 📚 Reference Material (official upstream)

Every page on this site is checked against the official repository
[`anthropics/rattle`](https://github.com/anthropics/rattle). Because the repository is huge
(58k+ tree entries, mostly the vendored Rust standard library), it is kept locally as a
**sparse, blobless clone** that is git-ignored and never deployed:

| Path | Size | What it is |
| :--- | :--- | :--- |
| `.upstream/rattle-repo/` | ~25 MB (13 MB `.git`) | Sparse clone of `anthropics/rattle` at `main` (`3237c1496bb7566637d2bacf51c67d8c984d4e56`, "Initial release", 2026-12-17) |
| `.upstream/docs/` | ~300 KB | Plain-text copies of the upstream Markdown docs, pulled out of the sparse tree for quick grepping |

### Structure of `.upstream/rattle-repo/`

```text
.upstream/rattle-repo/
└── rattle/                        # the repository's only top-level directory
    ├── docs/                      # human docs: GUIDE.md, REFERENCE.md, BY_HAND.md,
    │                              #   MACROS.md, THREAT_MODEL.md (+ _DETAILS)
    ├── library/
    │   ├── core/src/              # core: Option, Result, Future, task, macros
    │   ├── alloc/src/             # alloc: Vec, String, Box
    │   ├── std/src/               # std: io, fs, net, thread, sync, task …
    │   └── third_party/rust/      # vendored Rust std/core sources, e.g.
    │       ├── std/src/           #   io/, fs/, net/ (TcpListener, TcpStream, UdpSocket)
    │       └── core/src/          #   option/, result/, task, macros.rt (ready!)
    ├── tests/
    │   ├── programs/              # 65 full examples (cat, hello, counter, mutex, reopen, text, …)
    │   ├── first_programs/        # 17 small teaching programs (grades, maze, todo, …)
    │   ├── dialect/               # the Rust-dialect test suite + README
    │   └── outside/               # build-outside example (.bazelrc)
    └── third_party/rust/std/src/net  # pulled in for the net lookup types
```

### What is in `.upstream/docs/`

`rattle_docs_GUIDE.md`, `rattle_docs_REFERENCE.md`, `rattle_docs_BY_HAND.md`,
`rattle_docs_MACROS.md`, `rattle_docs_THREAT_MODEL.md`, `rattle_library_core_README.md`,
`rattle_library_std_README.md`, `rattle_tests_dialect_README.md`,
`rattle_tests_programs_README.md`, plus the repo `README.md` and `AGENTS.md`.

### How to refresh or extend the checkout

The clone is blobless (`--filter=blob:none --sparse`), so files outside the sparse set are
fetched on demand. Network access in this environment goes through the Clash Verge proxy on
port 7897:

```bash
export https_proxy=http://127.0.0.1:7897 http_proxy=http://127.0.0.1:7897

cd .upstream/rattle-repo
git fetch --depth 1 origin main
git sparse-checkout add rattle/library/alloc/src rattle/tests/dialect
# read arbitrary upstream files without touching the working tree:
git show HEAD:rattle/docs/REFERENCE.md | less
```

If the directory was ever deleted, recreate it with:

```bash
git clone --depth 1 --filter=blob:none --sparse \
  https://github.com/anthropics/rattle .upstream/rattle-repo
cd .upstream/rattle-repo
git sparse-checkout set \
  rattle/library/core/src rattle/library/std/src rattle/library/alloc/src \
  rattle/tests/programs rattle/tests/first_programs rattle/tests/dialect \
  rattle/docs rattle/tests/outside rattle/third_party/rust/std/src/net \
  rattle/library/third_party/rust/std/src rattle/library/third_party/rust/core/src
```

Note: several files under `library/std/src` and `library/core/src` are symlinks into
`third_party/`; if a file looks missing, add the matching `third_party` directory to the
sparse set as well.

---

## 📄 License

This project is licensed under the [MIT License](./LICENSE).
