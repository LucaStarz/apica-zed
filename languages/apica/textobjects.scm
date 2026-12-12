(function_declaration
  body: (block
    "{"
    (_)* @function.inside
    "}")) @function.around

(entry_declaration
  body: (block
    "{"
    (_)* @function.inside
    "}")) @function.around

(method_declaration
  body: (block
    "{"
    (_)* @function.inside
    "}")) @function.around

(constructor_declaration
  body: (block
    "{"
    (_)* @function.inside
    "}")) @function.around

(lambda_expression
  body: (block
    "{"
    (_)* @function.inside
    "}")) @function.around

(struct_declaration
  body: (struct_body
    "{"
    (_)* @class.inside
    "}")) @class.around

(enum_declaration
  body: (enum_body
    "{"
    (_)* @class.inside
    "}")) @class.around

(line_comment)+ @comment.around

(block_comment) @comment.around
