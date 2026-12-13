(specs_block
  "specs" @name) @item

(entry_declaration
  "entry" @context
  name: (identifier) @name) @item

(function_declaration
  "func" @context
  name: (identifier) @name
  parameters: (parameter_list
    "(" @context
    ")" @context)) @item

(source_file
  (global_declaration
    "global" @context
    (variable_declaration
      kind: _ @context
      name: (identifier) @name)) @item)

(source_file
  (variable_declaration
    kind: _ @context
    name: (identifier) @name) @item)


(enum_declaration
  "enum" @context
  name: (identifier) @name) @item

(struct_declaration
  "struct" @context
  name: (identifier) @name) @item

(method_declaration
  (visibility) @context
  (static)? @context
  "func" @context
  name: (identifier) @name
  parameters: (parameter_list
    "(" @context
    ")" @context)) @item

(constructor_declaration
  "constructor" @name
  parameters: (parameter_list
    "(" @context
    ")" @context)) @item

(field_declaration
  (visibility) @context
  (static)? @context
  kind: _ @context
  name: (identifier) @name) @item

(source_file
  (export_declaration
    "export" @context
    (variable_declaration
      kind: _ @context
      name: (identifier) @name)) @item)
