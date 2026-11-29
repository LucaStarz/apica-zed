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

