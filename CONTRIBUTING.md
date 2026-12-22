# Contributing to Rattle Docs

Thank you for helping improve the Rattle language documentation!

## How You Can Help

1. **Practical Code Recipes**: Provide clean, real-world examples showing how to use `std::*` modules.
2. **Clarifications & Typos**: Improve explanations, fix grammar, or clarify edge cases.
3. **Syntax Specifications**: Ensure the syntax rules match the latest compiler releases.

## Development Workflow

1. Fork the repository on GitHub.
2. Clone your fork locally:
   ```bash
   git clone https://github.com/<your-username>/docs.git
   cd docs
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the live-reloading dev server:
   ```bash
   npm run dev
   ```
5. Ensure the static build passes without errors:
   ```bash
   npm run build
   ```
6. Open a Pull Request against `main`.

## Documentation Standards

- **Code Blocks**: Always provide working snippets.
- **Tone**: Keep explanations concise, practical, and beginner-accessible.
- **Accuracy**: Keep code snippets in real Rattle syntax (plain `.rt` or `#![dialect(Rust)]`), checked against the official repository at [github.com/anthropics/rattle](https://github.com/anthropics/rattle). See [Reference Material](#-reference-material-official-upstream) for the local checkout used for verification.
