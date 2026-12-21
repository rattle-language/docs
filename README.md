# Rattle Docs (`rattle.page`)

> Community-driven, interactive API documentation, language syntax specifications, and practical recipes for the Rattle programming language.

🌐 **Website**: [https://rattle.page](https://rattle.page)  
🚀 **Interactive Playground & Cloud IDE**: [https://that.dev/learn/rattle](https://that.dev/learn/rattle)

---

## 🎯 Architecture & Mission

This repository contains the full static site generator source code for **[rattle.page](https://rattle.page)**, powered by [Astro](https://astro.build) and [Starlight](https://starlight.astro.build).

- **`rattle.page`**: Dedicated to fast, lightweight, and searchable API references, syntax specs, standard library recipes, and idioms.
- **`that.dev/learn/rattle`**: Powers the cloud-based execution cluster, interactive tutorials, step-by-step tracks, and online playgrounds.

---

## 🛠️ Project Structure

```text
├── public/               # Static assets & favicons
├── src/
│   ├── assets/           # Bundled images & graphics
│   ├── content/docs/     # Markdown/MDX documentation pages
│   │   ├── guides/       # Quickstart & installation tutorials
│   │   ├── syntax/       # Language specifications & syntax rules
│   │   └── reference/    # Standard library API docs (std::*)
│   └── styles/           # Custom brand theme & typography
├── astro.config.mjs      # Astro + Starlight configuration & sidebar schema
├── wrangler.toml         # Cloudflare Workers / Static Asset deployment config
└── package.json          # Project dependencies & build scripts
```

---

## 🚀 Local Development

### Prerequisites

- Node.js `v18.0.0` or higher
- npm or pnpm

### Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/rattledev/rattle-docs.git
   cd rattle-docs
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

## 📄 License

This project is licensed under the [MIT License](./LICENSE).
