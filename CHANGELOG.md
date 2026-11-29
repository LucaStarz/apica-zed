# Changelog

All notable changes to `apica-zed` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.4.0]

First release. It targets the language server of `apica-compiler` 0.4.0
(`apic lsp`) and matches the features of `apica-vscode` 0.4.0.

### Added

- Tree-sitter grammar for Apica (`tree-sitter-apica/`), following the parser of
  `apica-compiler`: `specs`, `entry`, `func` (default and variadic parameters),
  `global`, `var` / `const`, `if` / `else`, `while`, `for`, `try` / `catch` /
  `finally`, `throw`, lists, dictionaries, formatted strings with
  interpolation, references, casts, `typeof<…>` and ternaries. Newlines end
  statements like in the compiler, through an external scanner.
- Syntax highlighting: comments, strings, raw and formatted strings, escape
  sequences, characters, numbers, booleans, `null`, keywords, builtin types,
  `APICA::` builtins, function and method calls, parameters, constants and
  operators.
- Editor configuration: `//` and `/* */` comments, bracket matching,
  auto-closing pairs, auto-indentation, outline (specs, functions, entrypoints,
  globals) and function / comment text objects.
- Language server support through `apic lsp`: diagnostics, hover, completion,
  signature help, go to definition, find references, rename and document
  symbols.
- `apic` is taken from `lsp.apica.binary.path`, then from `PATH`, and is
  otherwise downloaded from the latest `apica-compiler` release and kept up to
  date. The last downloaded copy is used when GitHub cannot be reached.
- `lsp.apica.binary.path` expands `~` and resolves relative paths against the
  worktree; `lsp.apica.binary.arguments` replaces the default `["lsp"]`.

[Unreleased]: https://github.com/LucaStarz/apica-zed/compare/v0.4.0...HEAD
[0.4.0]: https://github.com/LucaStarz/apica-zed/releases/tag/v0.4.0
