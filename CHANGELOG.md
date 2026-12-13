# Changelog

All notable changes to `apica-zed` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.8.0]

Follows the language of `apica-compiler` 0.13.0.

### Added

- Highlighting of Doxygen comments (`/** … */`, `/*! … */`, `///`, `//!` and `///<`): their
  commands (`@param`, `\return`…), the names of the parameters and the code. They have their own
  grammar, `tree-sitter-apica-doc`.
- Enter continues a documentation comment on the next line.
- Grammar and highlighting: `do … while`, the `static` members of a structure, `APICA::Easing` and
  `APICA::ParticleConfig`.

## [0.7.0]

Follows the language of `apica-compiler` 0.12.0.

### Added

- Grammar and highlighting: `foreach (const item in collection)`, ranges
  (`foreach (const i in 0..10)`) and the `??` operator.

## [0.6.0]

Follows the language of `apica-compiler` 0.11.0.

### Added

- Highlighting: the builtin enumerations `APICA::TextAlign` and `APICA::BlendMode`, and
  the builtin structure `APICA::MoveResult`.
- Grammar and highlighting: `switch`, `case` and `default`.

## [0.5.0]

Catches up with the language of `apica-compiler` 0.10.0 (the grammar followed 0.4.0).

### Added

- Grammar: `lambda(params): type { … }` expressions; `enum Name { A, B = value }`;
  `struct Name { … }` with `public` / `private` attributes and methods and
  `constructor(…)` (these words stay usable as names elsewhere, like in the compiler);
  `import "path" as Name` and `import ( [export] "path" as Name, … )`; `export` before
  a top-level `var`, `const`, `func`, `enum` or `struct`.
- Grammar: types named by a keyword or a path: `enum<APICA::Key>`, `struct<Point>`,
  `function<null, int!>`.
- Highlighting: the new keywords, enumeration and structure names, enumeration members,
  attributes, methods, constructors, `this`, import aliases, the `builtin<…>` types
  (`builtin<font>`, `builtin<color>`, `builtin<canvas>`…), the builtin enumerations
  (`APICA::Key`, `HourFormat`, `MouseButton`, `FileMode`, `GamepadButton`,
  `GamepadAxis`), `APICA::AppInfo`, and the builtin constants (`APICA::PI`, `TAU`,
  `DEFAULT_FONT` and the colours).
- Outline: enumerations, structures with their attributes, methods and constructors,
  and exported globals. Text objects: methods, constructors and lambdas as functions,
  structures and enumerations as classes.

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

[Unreleased]: https://github.com/LucaStarz/apica-zed/compare/v0.8.0...HEAD
[0.8.0]: https://github.com/LucaStarz/apica-zed/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/LucaStarz/apica-zed/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/LucaStarz/apica-zed/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/LucaStarz/apica-zed/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/LucaStarz/apica-zed/releases/tag/v0.4.0
