/**
 * Tree-sitter grammar for the Apica language (`.apc`).
 *
 * It follows the parser of apica-compiler (`src/core/parser.rs`) but stays
 * permissive: placement rules (`func` and `entry` only at the top level,
 * `break` only in loops, known `specs` fields…) are left to `apic lsp`, so
 * highlighting keeps working on code the compiler would reject.
 *
 * Simple statements end with a `;`, a newline, a closing `}` or the end of
 * the file. The newline terminator comes from the external scanner
 * (`src/scanner.c`), which only emits it where a statement may end, so a
 * newline after an operator or inside parentheses is plain whitespace.
 */

const PREC = {
  member: 16,
  call: 16,
  postfix: 15,
  cast: 14,
  unary: 13,
  multiplicative: 12,
  additive: 11,
  shift: 10,
  relational: 9,
  equality: 8,
  bitwise_and: 7,
  bitwise_xor: 6,
  bitwise_or: 5,
  logical_and: 4,
  logical_or: 3,
  coalescing: 2,
  assignment: 1,
  ternary: 0,
};

const commaSep1 = (rule) => seq(rule, repeat(seq(',', rule)));
const commaSep = (rule) => optional(commaSep1(rule));
// A comma-separated list that accepts a trailing comma.
const commaList = (rule) => optional(seq(commaSep1(rule), optional(',')));

module.exports = grammar({
  name: 'apica',

  extras: ($) => [/\s/, $.line_comment, $.block_comment],

  externals: ($) => [$._automatic_terminator, $._error_sentinel],

  word: ($) => $.identifier,

  supertypes: ($) => [$._statement, $._expression],

  rules: {
    source_file: ($) => repeat(choice($._statement, ';')),

    // ───────────────────────────── Statements ─────────────────────────────

    _statement: ($) =>
      choice(
        $.specs_block,
        $.entry_declaration,
        $.function_declaration,
        $.enum_declaration,
        $.struct_declaration,
        $.import_declaration,
        $.export_declaration,
        $.global_declaration,
        $.variable_declaration,
        $.block,
        $.if_statement,
        $.switch_statement,
        $.while_statement,
        $.do_statement,
        $.for_statement,
        $.foreach_statement,
        $.try_statement,
        $.throw_statement,
        $.return_statement,
        $.break_statement,
        $.continue_statement,
        $.expression_statement,
      ),

    _terminator: ($) => choice(';', $._automatic_terminator),

    block: ($) => seq('{', repeat(choice($._statement, ';')), '}'),

    specs_block: ($) => seq('specs', '{', commaList($.spec_field), '}'),

    spec_field: ($) =>
      seq(field('name', $.identifier), ':', field('value', $._expression)),

    entry_declaration: ($) =>
      seq('entry', field('name', $.identifier), field('body', $.block)),

    function_declaration: ($) =>
      seq(
        'func',
        field('name', $.identifier),
        field('parameters', $.parameter_list),
        optional(seq(':', field('return_type', $.type))),
        field('body', $.block),
      ),

    parameter_list: ($) =>
      seq('(', commaList(choice($.parameter, $.variadic_parameter)), ')'),

    parameter: ($) =>
      seq(
        field('name', $.identifier),
        ':',
        field('type', $.type),
        optional(seq('=', field('default', $._expression))),
      ),

    // `values<int!>`: any number of `int!` arguments.
    variadic_parameter: ($) =>
      seq(field('name', $.identifier), '<', field('type', $.type), '>'),

    global_declaration: ($) => seq('global', $._statement),

    // `enum Color { Blue, Red = 0x23, Green }`
    enum_declaration: ($) =>
      seq('enum', field('name', $.identifier), field('body', $.enum_body)),

    enum_body: ($) => seq('{', commaList($.enum_member), '}'),

    enum_member: ($) =>
      seq(field('name', $.identifier), optional(seq('=', field('value', $._expression)))),

    // `struct Point { public var x: int! = 0  constructor(x: int!) { … }  private func … }`
    struct_declaration: ($) =>
      seq('struct', field('name', $.identifier), field('body', $.struct_body)),

    struct_body: ($) =>
      seq(
        '{',
        repeat(choice($.field_declaration, $.method_declaration, $.constructor_declaration, ';')),
        '}',
      ),

    visibility: (_) => choice('public', 'private'),

    // A member of the structure itself: `Enemy.MAX_LIFE`, `Vector2.zero()`.
    static: (_) => 'static',

    field_declaration: ($) =>
      seq(
        field('visibility', $.visibility),
        optional($.static),
        $._variable_declarator,
        $._terminator,
      ),

    method_declaration: ($) =>
      seq(
        field('visibility', $.visibility),
        optional($.static),
        'func',
        field('name', $.identifier),
        field('parameters', $.parameter_list),
        optional(seq(':', field('return_type', $.type))),
        field('body', $.block),
      ),

    constructor_declaration: ($) =>
      seq(
        optional(field('visibility', $.visibility)),
        'constructor',
        field('parameters', $.parameter_list),
        field('body', $.block),
      ),

    // `import "src/utils.apc" as Utils` or `import ( "a.apc" as A, export "b.apc" as B )`
    import_declaration: ($) =>
      seq('import', choice($.import_entry, seq('(', commaList($.import_entry), ')'))),

    import_entry: ($) =>
      seq(
        optional('export'),
        field('path', $.string),
        'as',
        field('alias', alias($.identifier, $.namespace_identifier)),
      ),

    export_declaration: ($) =>
      seq(
        'export',
        choice(
          $.variable_declaration,
          $.function_declaration,
          $.enum_declaration,
          $.struct_declaration,
        ),
      ),

    variable_declaration: ($) => seq($._variable_declarator, $._terminator),

    _variable_declarator: ($) =>
      seq(
        field('kind', choice('var', 'const')),
        field('name', $.identifier),
        optional(seq(':', field('type', $.type))),
        optional(seq('=', field('value', $._expression))),
      ),

    if_statement: ($) =>
      prec.right(
        seq(
          'if',
          field('condition', $.parenthesized_expression),
          field('consequence', $._statement),
          optional(seq('else', field('alternative', $._statement))),
        ),
      ),

    // `switch (value) { case a, b: …  default: … }`: a branch ends by itself.
    switch_statement: ($) =>
      seq(
        'switch',
        field('value', $.parenthesized_expression),
        field('body', $.switch_body),
      ),

    switch_body: ($) =>
      seq('{', repeat(choice($.switch_case, $.switch_default, ';')), '}'),

    switch_case: ($) =>
      prec.right(
        seq(
          'case',
          commaSep1(field('value', $._expression)),
          ':',
          repeat(choice($._statement, ';')),
        ),
      ),

    switch_default: ($) =>
      prec.right(seq('default', ':', repeat(choice($._statement, ';')))),

    while_statement: ($) =>
      seq(
        'while',
        field('condition', $.parenthesized_expression),
        field('body', $._statement),
      ),

    do_statement: ($) =>
      seq(
        'do',
        field('body', $._statement),
        'while',
        field('condition', $.parenthesized_expression),
        $._terminator,
      ),

    for_statement: ($) =>
      seq(
        'for',
        '(',
        optional(
          field(
            'initializer',
            choice(alias($._variable_declarator, $.variable_declaration), $._expression),
          ),
        ),
        ';',
        optional(field('condition', $._expression)),
        ';',
        optional(field('update', $._expression)),
        ')',
        field('body', $._statement),
      ),

    foreach_statement: ($) =>
      seq(
        'foreach',
        '(',
        'const',
        field('variable', $.identifier),
        optional(seq(',', field('variable', $.identifier))),
        'in',
        field('collection', choice($._expression, $.range)),
        ')',
        field('body', $._statement),
      ),

    // `0..10`, only in `foreach`.
    range: ($) => seq(field('start', $._expression), '..', field('end', $._expression)),

    try_statement: ($) =>
      prec.right(
        seq(
          'try',
          field('body', $.block),
          repeat1($.catch_clause),
          optional($.finally_clause),
        ),
      ),

    catch_clause: ($) =>
      seq(
        'catch',
        optional(
          seq(
            '(',
            field('name', $.identifier),
            optional(seq(':', field('error', alias($.identifier, $.type_identifier)))),
            ')',
          ),
        ),
        field('body', $.block),
      ),

    finally_clause: ($) => seq('finally', field('body', $.block)),

    throw_statement: ($) => seq('throw', $._expression, $._terminator),

    return_statement: ($) => seq('return', optional($._expression), $._terminator),

    break_statement: ($) => seq('break', $._terminator),

    continue_statement: ($) => seq('continue', $._terminator),

    expression_statement: ($) => seq($._expression, $._terminator),

    // ─────────────────────────────── Types ────────────────────────────────

    // `int`, `string!`, `list<int!>!`, `dict<string!, any>`, `enum<APICA::Key>`,
    // `struct<Point>`, `builtin<font>!`, `function<null, int!>`…
    type: ($) =>
      prec.right(
        seq(
          field(
            'name',
            choice(
              alias($.identifier, $.type_identifier),
              alias('enum', $.type_identifier),
              alias('struct', $.type_identifier),
              alias($.null, $.type_identifier),
              $.scoped_type_identifier,
            ),
          ),
          optional(field('arguments', $.type_arguments)),
          optional(field('non_null', $.non_null_marker)),
        ),
      ),

    type_arguments: ($) => seq('<', commaSep($.type), '>'),

    // `APICA::Key` in `enum<APICA::Key>`, `Shapes::Point` in `struct<Shapes::Point>`.
    scoped_type_identifier: ($) =>
      seq(
        field('path', alias($.identifier, $.namespace_identifier)),
        '::',
        field('name', alias($.identifier, $.type_identifier)),
      ),

    non_null_marker: (_) => '!',

    // ──────────────────────────── Expressions ─────────────────────────────

    _expression: ($) =>
      choice(
        $.identifier,
        $.scoped_identifier,
        $.integer,
        $.float,
        $.string,
        $.raw_string,
        $.formatted_string,
        $.character,
        $.true,
        $.false,
        $.null,
        $.list_literal,
        $.dict_literal,
        $.parenthesized_expression,
        $.call_expression,
        $.member_expression,
        $.index_expression,
        $.unary_expression,
        $.update_expression,
        $.cast_expression,
        $.binary_expression,
        $.assignment_expression,
        $.ternary_expression,
        $.typeof_expression,
        $.lambda_expression,
      ),

    parenthesized_expression: ($) => seq('(', $._expression, ')'),

    // `APICA::LognInfo`
    scoped_identifier: ($) =>
      seq(
        field('path', choice($.identifier, $.scoped_identifier)),
        '::',
        field('name', $.identifier),
      ),

    call_expression: ($) =>
      prec(
        PREC.call,
        seq(field('function', $._expression), field('arguments', $.argument_list)),
      ),

    argument_list: ($) => seq('(', commaList(choice($.named_argument, $._expression)), ')'),

    named_argument: ($) =>
      seq(field('name', $.identifier), ':', field('value', $._expression)),

    member_expression: ($) =>
      prec(
        PREC.member,
        seq(
          field('object', $._expression),
          field('operator', choice('.', '?.')),
          field('property', alias($.identifier, $.property_identifier)),
        ),
      ),

    index_expression: ($) =>
      prec(
        PREC.member,
        seq(field('object', $._expression), '[', field('index', $._expression), ']'),
      ),

    unary_expression: ($) =>
      prec(
        PREC.unary,
        seq(
          field('operator', choice('&', '*', '-', '~', '!', '++', '--')),
          field('operand', $._expression),
        ),
      ),

    update_expression: ($) =>
      prec.left(
        PREC.postfix,
        seq(field('operand', $._expression), field('operator', choice('++', '--'))),
      ),

    cast_expression: ($) =>
      prec.left(
        PREC.cast,
        seq(field('value', $._expression), 'as', field('type', $.type)),
      ),

    binary_expression: ($) => {
      const table = [
        [PREC.multiplicative, choice('*', '/', '%')],
        [PREC.additive, choice('+', '-')],
        [PREC.shift, choice('<<', '>>')],
        [PREC.relational, choice('<', '<=', '>', '>=')],
        [PREC.equality, choice('==', '!=')],
        [PREC.bitwise_and, '&'],
        [PREC.bitwise_xor, '^'],
        [PREC.bitwise_or, '|'],
        [PREC.logical_and, '&&'],
        [PREC.logical_or, '||'],
      ];
      return choice(
        prec.right(
          PREC.coalescing,
          seq(
            field('left', $._expression),
            field('operator', '??'),
            field('right', $._expression),
          ),
        ),
        ...table.map(([precedence, operator]) =>
          prec.left(
            precedence,
            seq(
              field('left', $._expression),
              field('operator', operator),
              field('right', $._expression),
            ),
          ),
        ),
      );
    },

    assignment_expression: ($) =>
      prec.right(
        PREC.assignment,
        seq(
          field('left', $._expression),
          field(
            'operator',
            choice('=', '+=', '-=', '*=', '/=', '%=', '@=', '&=', '|=', '^=', '<<=', '>>='),
          ),
          field('right', $._expression),
        ),
      ),

    // `? condition : when_true : when_false`
    ternary_expression: ($) =>
      prec.right(
        PREC.ternary,
        seq(
          '?',
          field('condition', $._expression),
          ':',
          field('consequence', $._expression),
          ':',
          field('alternative', $._expression),
        ),
      ),

    // `lambda(x: int!): int! { return x * 2 }`
    lambda_expression: ($) =>
      seq(
        'lambda',
        field('parameters', $.parameter_list),
        optional(seq(':', field('return_type', $.type))),
        field('body', $.block),
      ),

    typeof_expression: ($) => seq('typeof', '<', field('type', $.type), '>'),

    list_literal: ($) => seq('[', commaList($._expression), ']'),

    // `[:]` or `["a": 1, "b": 2]`
    dict_literal: ($) =>
      seq('[', choice(':', commaSep1($.dict_entry), seq(commaSep1($.dict_entry), ',')), ']'),

    dict_entry: ($) =>
      seq(field('key', $._expression), ':', field('value', $._expression)),

    // ───────────────────────────── Literals ───────────────────────────────

    identifier: (_) => /[\p{L}_][\p{L}\p{N}_]*/,

    integer: (_) =>
      token(choice(/0b[01_]*/, /0o[0-7_]*/, /0x[0-9a-fA-F_]*/, /[0-9][0-9_]*/)),

    float: (_) =>
      token(
        choice(
          /[0-9][0-9_]*\.[0-9][0-9_]*([eE][+-][0-9][0-9_]*)?/,
          /[0-9][0-9_]*[eE][+-][0-9][0-9_]*/,
        ),
      ),

    true: (_) => 'true',
    false: (_) => 'false',
    null: (_) => 'null',

    // `'a'`, `'€'`, `'\n'`, `'\x41'`, `'\B1010'`, `'\o101'`, `'\u20AC'`
    character: (_) => token(/'(\\.[0-9a-fA-F]*|[^'\\\r\n])'/),

    escape_sequence: (_) =>
      token.immediate(/\\(B[01]+|o[0-7]+|[ux][0-9a-fA-F]+|.)/),

    string: ($) =>
      seq(
        '"',
        repeat(choice(alias(token.immediate(prec(1, /[^"\\]+/)), $.string_content), $.escape_sequence)),
        token.immediate('"'),
      ),

    raw_string: ($) =>
      seq(
        '`',
        optional(alias(token.immediate(prec(1, /[^`]+/)), $.string_content)),
        token.immediate('`'),
      ),

    // `$"Hello {name}!"`, with `{{` / `}}` for literal braces.
    formatted_string: ($) =>
      seq(
        '$"',
        repeat(
          choice(
            alias(token.immediate(prec(1, /[^"\\{}]+/)), $.string_content),
            $.escape_sequence,
            alias(token.immediate('{{'), $.escape_sequence),
            alias(token.immediate('}}'), $.escape_sequence),
            $.interpolation,
          ),
        ),
        token.immediate('"'),
      ),

    interpolation: ($) => seq(token.immediate('{'), $._expression, '}'),

    line_comment: (_) => token(seq('//', /[^\n]*/)),

    block_comment: (_) => token(seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/')),
  },
});
