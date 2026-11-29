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

(line_comment)+ @comment.around

(block_comment) @comment.around
