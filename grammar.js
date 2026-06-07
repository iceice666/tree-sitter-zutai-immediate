/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

/**
 * Tree-sitter grammar for Zutai immediate mode (.zti).
 *
 * .zti is a pure data literal format: no expressions, no operators.
 * Top-level must be a block. Numbers do not include a sign prefix.
 */
module.exports = grammar({
  name: 'zutai_immediate',

  extras: $ => [/\s+/],
  // .zti canonical v0 has no comments, but we accept them for tooling convenience.

  rules: {
    document: $ => $.block,

    block: $ => seq('{', repeat($.pair), '}'),

    pair: $ => seq(field('name', $.field_name), '=', field('value', $._value), ';'),

    _value: $ => choice(
      $.bool,
      $.float,
      $.integer,
      $.string,
      $.atom,
      $.array,
      $.block,
    ),

    array: $ => seq('[', repeat($.array_item), ']'),

    array_item: $ => seq($._value, ';'),

    bool: $ => choice('true', 'false'),

    // Float must appear before integer so "1.5" matches float, not integer + junk.
    // Handles both decimal (`1.5e9`) and exponent-only (`1e9`) forms.
    float: $ => token(seq(
      /[0-9]+/,
      choice(
        seq('.', /[0-9]+/, optional(seq(/[eE]/, optional(/[+-]/), /[0-9]+/))),
        seq(/[eE]/, optional(/[+-]/), /[0-9]+/),
      ),
    )),

    integer: $ => /[0-9]+/,

    string: $ => seq(
      '"',
      repeat(choice(
        token.immediate(/[^"\\]+/),
        $.escape_seq,
      )),
      '"',
    ),

    escape_seq: $ => token.immediate(seq('\\', /[^\r\n]/)),

    atom: $ => seq('#', token.immediate(/[A-Za-z_][A-Za-z0-9_-]*/)),

    // Field names allow hyphens (e.g. target-triple).
    // No expression context in .zti so there is no subtraction conflict.
    field_name: $ => /[A-Za-z_][A-Za-z0-9_-]*/,
  },
});
