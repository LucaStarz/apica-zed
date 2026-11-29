; Identifiers ----------------------------------------------------------------

(identifier) @variable

((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9_]*$"))

(property_identifier) @property

(parameter
  name: (identifier) @variable.parameter)

(variadic_parameter
  name: (identifier) @variable.parameter)

(catch_clause
  name: (identifier) @variable.parameter)

(named_argument
  name: (identifier) @variable.parameter)

(spec_field
  name: (identifier) @property)

; Types ----------------------------------------------------------------------

(type_identifier) @type

((type_identifier) @type.builtin
  (#any-of? @type.builtin
    "any" "int" "uint" "float" "bool" "char" "string" "error" "type" "reference" "list" "dict"))

(non_null_marker) @operator

; Functions ------------------------------------------------------------------

(function_declaration
  name: (identifier) @function)

(entry_declaration
  name: (identifier) @function.special)

(call_expression
  function: (identifier) @function)

(call_expression
  function: (member_expression
    property: (property_identifier) @function.method))

(call_expression
  function: (scoped_identifier
    name: (identifier) @function.builtin))

((call_expression
  function: (identifier) @function.builtin)
  (#eq? @function.builtin "error"))

; `APICA::`
(scoped_identifier
  path: (identifier) @type)

; Literals -------------------------------------------------------------------

[
  (string)
  (raw_string)
  (formatted_string)
] @string

(character) @string.special

(escape_sequence) @string.escape

(interpolation
  "{" @punctuation.special
  "}" @punctuation.special)

(formatted_string
  "$\"" @string.special)

[
  (integer)
  (float)
] @number

[
  (true)
  (false)
] @boolean

(null) @constant.builtin

[
  (line_comment)
  (block_comment)
] @comment

; Keywords -------------------------------------------------------------------

[
  "specs"
  "entry"
  "func"
  "global"
  "var"
  "const"
] @keyword

[
  "if"
  "else"
  "while"
  "for"
  "return"
  "try"
  "catch"
  "finally"
  "throw"
] @keyword

[
  "break"
  "continue"
] @keyword

[
  "as"
  "typeof"
] @keyword

; Operators and punctuation --------------------------------------------------

[
  "+" "-" "*" "/" "%"
  "<<" ">>"
  "<" "<=" ">" ">="
  "==" "!="
  "&" "^" "|" "~" "!"
  "&&" "||"
  "++" "--"
  "=" "+=" "-=" "*=" "/=" "%=" "@=" "&=" "|=" "^=" "<<=" ">>="
  "?"
] @operator

(ternary_expression ":" @operator)

[
  "."
  "?."
  "::"
  ","
  ";"
  ":"
] @punctuation.delimiter

[
  "(" ")"
  "[" "]"
  "{" "}"
] @punctuation.bracket

(type_arguments
  "<" @punctuation.bracket
  ">" @punctuation.bracket)

(variadic_parameter
  "<" @punctuation.bracket
  ">" @punctuation.bracket)

(typeof_expression
  "<" @punctuation.bracket
  ">" @punctuation.bracket)
