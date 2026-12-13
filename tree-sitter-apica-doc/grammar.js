/**
 * @file Tree-sitter grammar for the documentation comments of Apica (Doxygen).
 *
 * It reads one comment, markers included: `/** … *\/`, `/*! … *\/`, `///`, `//!` and their
 * trailing forms (`///<`…). Zed injects it into the comments of the `apica` grammar.
 *
 * The names of the commands are those of `apica-compiler` (`src/core/docs/comment.rs`).
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const COMMANDS = [
  'brief', 'short', 'details', 'return', 'returns', 'result', 'note', 'remark', 'remarks',
  'warning', 'attention', 'important', 'deprecated', 'see', 'sa', 'since', 'version', 'date',
  'author', 'authors', 'copyright', 'todo', 'bug', 'pre', 'post', 'invariant', 'par', 'example',
  'file', 'mainpage', 'code', 'verbatim', 'endcode', 'endverbatim', 'ingroup', 'addtogroup',
  'defgroup', 'name', 'fn', 'var', 'struct', 'class', 'enum', 'internal', 'endinternal',
  'private', 'public', 'hideinitializer', 'showinitializer', 'tableofcontents', 'endlink',
];

const command = (names) =>
  token(prec(2, seq(choice('@', '\\'), choice(...names))));

module.exports = grammar({
  name: 'apica_doc',

  extras: (_) => [/\s/],

  rules: {
    document: ($) => seq($.open_marker, repeat($._element)),

    open_marker: (_) => token(choice(/\/\/[\/!]<?/, /\/\*[*!]<?/)),

    _element: ($) =>
      choice(
        $.parameter_command,
        $.error_command,
        $.value_command,
        $.word_command,
        $.simple_command,
        $.code,
        $.close_marker,
        $._unknown_command,
        $._margin,
        $._word,
        $._symbol,
      ),

    // `@param[in,out] name`
    parameter_command: ($) =>
      prec.right(seq(
        field('command', alias(command(['param', 'tparam']), $.command_name)),
        optional(field('direction', $.direction)),
        optional(field('name', $.parameter_name)),
      )),
    direction: (_) => token.immediate(/\[[a-z, ]*\]/),
    parameter_name: (_) => token(prec(1, /[\p{L}_][\p{L}\p{N}_]*/)),

    // `@throws Name`
    error_command: ($) =>
      prec.right(seq(
        field('command', alias(command(['throw', 'throws', 'exception']), $.command_name)),
        optional(field('name', $.error_name)),
      )),
    error_name: (_) => token(prec(1, /[\p{L}_][\p{L}\p{N}_:]*/)),

    // `@retval value`
    value_command: ($) =>
      prec.right(seq(
        field('command', alias(token(prec(2, /[@\\]retval/)), $.command_name)),
        optional(field('value', $.value)),
      )),
    value: (_) => token(prec(1, /[^\s*@\\`]+/)),

    // Commands applied to one word: `@p name`, `@ref Item.member()`.
    word_command: ($) =>
      prec.right(seq(
        field('command', alias(command(['p', 'c', 'a', 'b', 'e', 'em', 'ref', 'link']), $.command_name)),
        optional(field('word', $.word)),
      )),
    word: (_) =>
      prec.right(seq(
        token(prec(1, /[\p{L}\p{N}_#]+/)),
        repeat(token.immediate(prec(1, /(\.|::)[\p{L}\p{N}_]+/))),
        optional(token.immediate(prec(1, '()'))),
      )),

    simple_command: ($) => field('command', alias(command(COMMANDS), $.command_name)),

    // `@parameter` is not `@param`.
    _unknown_command: (_) => token(prec(2, /[@\\][a-zA-Z]+/)),

    code: (_) => token(/`[^`\r\n]+`/),

    close_marker: (_) => token(prec(3, '*/')),
    // The `*` at the start of the lines, and the one of `**bold**`.
    _margin: (_) => '*',
    // `me@example.com` holds no command.
    _word: (_) => /[^\s@\\`*][^\s`*]*/,
    _symbol: (_) => /[@\\`]/,
  },
});
