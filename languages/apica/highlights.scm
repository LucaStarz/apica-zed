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

((identifier) @variable.special
  (#eq? @variable.special "this"))

(enum_member
  name: (identifier) @constant)

(field_declaration
  name: (identifier) @property)

(namespace_identifier) @type

; Types ----------------------------------------------------------------------

(type_identifier) @type

((type_identifier) @type.builtin
  (#any-of? @type.builtin
    "any" "int" "uint" "float" "bool" "char" "string" "error" "type" "reference" "list" "dict"
    "function" "enum" "struct" "builtin" "null"))

; The kind in `builtin<font>`, `builtin<color>`, `builtin<canvas>`…
(type
  name: (type_identifier) @_builtin
  arguments: (type_arguments
    (type
      name: (type_identifier) @type.builtin))
  (#eq? @_builtin "builtin"))

(enum_declaration
  name: (identifier) @type)

(struct_declaration
  name: (identifier) @type)

(non_null_marker) @operator

; Functions ------------------------------------------------------------------

(function_declaration
  name: (identifier) @function)

(method_declaration
  name: (identifier) @function.method)

(constructor_declaration
  "constructor" @constructor)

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

; `APICA::`, import aliases
(scoped_identifier
  path: (identifier) @type)

; The builtin enumerations and structures: `APICA::Key.Space`, `APICA::AppInfo`…
((scoped_identifier
  path: (identifier) @_package
  name: (identifier) @type)
  (#eq? @_package "APICA")
  (#any-of? @type
    "Key" "HourFormat" "MouseButton" "FileMode" "GamepadButton" "GamepadAxis" "TextAlign"
    "BlendMode" "Easing" "AppInfo" "MoveResult" "ParticleConfig"))

; The builtin constants: `APICA::PI`, `APICA::DEFAULT_FONT`, `APICA::WHITE`…
((scoped_identifier
  path: (identifier) @_package
  name: (identifier) @constant.builtin)
  (#eq? @_package "APICA")
  (#match? @constant.builtin "^[A-Z][A-Z0-9_]*$"))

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

; `/** … */`, `///`, `///<`…: their commands come from injections.scm
([
  (line_comment)
  (block_comment)
] @comment.doc
  (#match? @comment.doc "^(///([^/]|$)|//!|/\\*\\*[^*/]|/\\*!)"))

; Keywords -------------------------------------------------------------------

[
  "specs"
  "entry"
  "func"
  "lambda"
  "global"
  "var"
  "const"
  "enum"
  "struct"
  "import"
  "export"
] @keyword

(visibility) @keyword
(static) @keyword

[
  "if"
  "else"
  "switch"
  "case"
  "default"
  "do"
  "while"
  "for"
  "foreach"
  "in"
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
  "&&" "||" "??"
  ".."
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
