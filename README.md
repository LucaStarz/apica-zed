# apica-zed

[Zed](https://zed.dev) extension for the Apica language. It adds syntax highlighting
for Apica source files (`.apc`) and connects Zed to the language server shipped with
[`apica-compiler`](https://github.com/LucaStarz/apica-compiler) (`apic lsp`).

## Features

- Syntax highlighting from a Tree-sitter grammar (comments, strings, raw and
  formatted strings with their `{…}` interpolations, escape sequences, characters,
  numbers, keywords, builtin types including `function<…>`, `enum<…>`, `struct<…>`
  and `builtin<…>`, enumerations, structures (attributes, methods, constructors,
  `this`), lambdas, imports and exports, `APICA::` builtins, the builtin enumerations
  (`APICA::Key`, `MouseButton`, `GamepadButton`…) and constants (`APICA::PI`,
  `APICA::WHITE`…), function and method calls, parameters, constants, operators).
- Editor configuration: `//` and `/* */` comments, bracket matching, auto-closing
  pairs, auto-indentation, outline (`specs`, functions, entrypoints, globals,
  enumerations, structures and their members) and function / class / comment text
  objects.
- Everything `apic lsp` provides: diagnostics, hover, completion, signature help,
  go to definition, find references, rename and document symbols.

## Requirements

The language features need the `apic` compiler. The extension looks for it in this
order:

1. `lsp.apica.binary.path` in your Zed settings;
2. `apic` in your `PATH`;
3. otherwise it downloads `apic` from the
   [latest release](https://github.com/LucaStarz/apica-compiler/releases/latest)
   and updates it when a new release comes out. Without network access, the last
   downloaded copy is used.

Syntax highlighting works without `apic`.

## Settings

In `settings.json` (`zed: open settings`):

```json
{
  "lsp": {
    "apica": {
      "binary": {
        "path": "~/.cargo/bin/apic",
        "arguments": ["lsp"]
      }
    }
  }
}
```

| Setting                     | Default   | Description                                                            |
| --------------------------- | --------- | ---------------------------------------------------------------------- |
| `lsp.apica.binary.path`     | none      | Path to `apic`; `~` is expanded, relative paths start at the worktree root |
| `lsp.apica.binary.arguments`| `["lsp"]` | Arguments passed to `apic` to start the language server                |

## Commands

Zed provides these for every language server:

| Command                                 | Description                               |
| --------------------------------------- | ----------------------------------------- |
| `editor: restart language server`       | Stops and restarts `apic lsp`             |
| `dev: open language server logs`        | Opens the server log and the RPC trace    |

The language server status (downloading, failed…) appears in the status bar.

## Development

Requirements: Rust installed through `rustup` (Zed builds the extension for
`wasm32-wasip2`), and Node.js to work on the grammar.

Zed fetches the grammar with git, from the commit given in `extension.toml`. To try
the extension locally:

1. Commit the repository (the grammar in `tree-sitter-apica/` must be committed).
2. In `extension.toml`, point `[grammars.apica]` at that commit:

   ```toml
   [grammars.apica]
   repository = "file:///absolute/path/to/apica-zed"
   rev = "<commit sha>"
   path = "tree-sitter-apica"
   ```

3. In Zed, run `zed: install dev extension` and pick this folder.

Before publishing, set `repository` back to the GitHub URL and `rev` to the pushed
commit that holds the grammar.

### Grammar

```sh
cd tree-sitter-apica
npm install
npx tree-sitter generate   # regenerates src/parser.c after editing grammar.js
npx tree-sitter test       # runs test/corpus
npx tree-sitter parse ../path/to/file.apc
```

Commit the regenerated `src/` with the grammar: Zed compiles `src/parser.c` and
`src/scanner.c` and does not run `tree-sitter generate`.

| Path                               | Role                                               |
| ---------------------------------- | -------------------------------------------------- |
| `src/lib.rs`                       | Finds or downloads `apic` and starts `apic lsp`    |
| `extension.toml`                   | Extension manifest: grammar and language server    |
| `languages/apica/config.toml`      | Comments, brackets and file extension              |
| `languages/apica/*.scm`            | Highlighting, brackets, indentation, outline, text objects |
| `tree-sitter-apica/grammar.js`     | Tree-sitter grammar                                |
| `tree-sitter-apica/src/scanner.c`  | Ends statements on newlines, like the compiler     |
| `tree-sitter-apica/test/corpus/`   | Grammar tests                                      |

## License

MIT — see [LICENSE](LICENSE).
