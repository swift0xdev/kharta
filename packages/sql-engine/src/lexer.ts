export type TokenType =
  | "IDENT"
  | "STRING"
  | "NUMBER"
  | "STAR"
  | "COMMA"
  | "DOT"
  | "LPAREN"
  | "RPAREN"
  | "OP"
  | "SEMI"
  | "EOF";

export interface Token {
  type: TokenType;
  value: string;
  pos: number;
}

const TWO_CHAR_OPS = new Set(["!=", "<>", "<=", ">=", "||"]);
const ONE_CHAR_OPS = new Set(["=", "<", ">", "+", "-", "/", "%"]);

/** Lexer for the Kharta SQL subset (supports single-quoted strings, Unicode identifiers, numbers, and comments). */
export function tokenizeSql(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const n = input.length;

  while (i < n) {
    const ch = input[i]!;
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    // Line comment -- ...
    if (ch === "-" && input[i + 1] === "-") {
      while (i < n && input[i] !== "\n") i++;
      continue;
    }
    // Block comment /* ... */
    if (ch === "/" && input[i + 1] === "*") {
      i += 2;
      while (i < n && !(input[i] === "*" && input[i + 1] === "/")) i++;
      i += 2;
      continue;
    }
    if (ch === "*") {
      tokens.push({ type: "STAR", value: "*", pos: i++ });
      continue;
    }
    if (ch === ",") {
      tokens.push({ type: "COMMA", value: ",", pos: i++ });
      continue;
    }
    if (ch === ".") {
      tokens.push({ type: "DOT", value: ".", pos: i++ });
      continue;
    }
    if (ch === "(") {
      tokens.push({ type: "LPAREN", value: "(", pos: i++ });
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "RPAREN", value: ")", pos: i++ });
      continue;
    }
    if (ch === ";") {
      tokens.push({ type: "SEMI", value: ";", pos: i++ });
      continue;
    }
    if (ch === "'" || ch === '"') {
      const quote = ch;
      const start = i++;
      let buf = "";
      while (i < n) {
        if (input[i] === quote && input[i + 1] === quote) {
          buf += quote;
          i += 2;
          continue;
        }
        if (input[i] === quote) {
          i++;
          break;
        }
        buf += input[i++];
      }
      tokens.push({
        type: quote === "'" ? "STRING" : "IDENT",
        value: buf,
        pos: start,
      });
      continue;
    }
    const pair = input.slice(i, i + 2);
    if (TWO_CHAR_OPS.has(pair)) {
      tokens.push({ type: "OP", value: pair, pos: i });
      i += 2;
      continue;
    }
    if (ONE_CHAR_OPS.has(ch)) {
      tokens.push({ type: "OP", value: ch, pos: i++ });
      continue;
    }
    if (/\d/.test(ch)) {
      const start = i;
      while (i < n && /[\d.]/.test(input[i]!)) i++;
      tokens.push({ type: "NUMBER", value: input.slice(start, i), pos: start });
      continue;
    }
    if (/[\p{L}_]/u.test(ch)) {
      const start = i;
      while (i < n && /[\p{L}\p{N}_]/u.test(input[i]!)) i++;
      tokens.push({ type: "IDENT", value: input.slice(start, i), pos: start });
      continue;
    }
    throw new Error(`SQL lex error: unexpected character "${ch}" at position ${i}`);
  }

  tokens.push({ type: "EOF", value: "", pos: n });
  return tokens;
}
