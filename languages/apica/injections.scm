; The commands of the documentation comments (`@param`, `@return`…).
([
  (line_comment)
  (block_comment)
] @injection.content
  (#match? @injection.content "^(///([^/]|$)|//!|/\\*\\*[^*/]|/\\*!)")
  (#set! injection.language "ApicaDoc"))
