// External scanner for tree-sitter-apica.
//
// Apica ends simple statements (declarations, expressions, `return`, `throw`,
// `break`, `continue`) with a `;`, a newline, a closing `}` or the end of the
// file. The parser only asks for a terminator where a statement could end, so
// a newline after a binary operator (`a +` / `b`) or inside a call
// (`f(a,` / `b)`) stays plain whitespace, as it does in apica-compiler.
//
// The terminator is zero-width: it never includes the newline or the `}`.

#include "tree_sitter/parser.h"

enum TokenType {
  AUTOMATIC_TERMINATOR,
  // Never used by the grammar: it is only valid during error recovery, when
  // every token is.
  ERROR_SENTINEL,
};

void *tree_sitter_apica_external_scanner_create(void) { return NULL; }

void tree_sitter_apica_external_scanner_destroy(void *payload) { (void)payload; }

unsigned tree_sitter_apica_external_scanner_serialize(void *payload, char *buffer) {
  (void)payload;
  (void)buffer;
  return 0;
}

void tree_sitter_apica_external_scanner_deserialize(void *payload, const char *buffer,
                                                    unsigned length) {
  (void)payload;
  (void)buffer;
  (void)length;
}

bool tree_sitter_apica_external_scanner_scan(void *payload, TSLexer *lexer,
                                             const bool *valid_symbols) {
  (void)payload;

  if (valid_symbols[ERROR_SENTINEL] || !valid_symbols[AUTOMATIC_TERMINATOR]) {
    return false;
  }

  lexer->result_symbol = AUTOMATIC_TERMINATOR;
  lexer->mark_end(lexer);

  for (;;) {
    if (lexer->eof(lexer)) {
      return true;
    }
    switch (lexer->lookahead) {
      case ' ':
      case '\t':
      case '\r':
      case '\f':
      case '\v':
        lexer->advance(lexer, true);
        break;
      case '\n':
      case '}':
        return true;
      default:
        // A comment, a `;` or the rest of the statement: let the regular
        // lexer handle it. The scanner runs again after a `// comment`.
        return false;
    }
  }
}
