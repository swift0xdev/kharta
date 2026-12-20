import { tokenizeSql, type Token } from "./lexer.js";

export type Expr =
  | { kind: "literal"; value: string | number | boolean | null }
  | { kind: "ident"; name: string }
  | { kind: "star" }
  | { kind: "unary"; op: "NOT" | "-"; expr: Expr }
  | { kind: "binary"; op: string; left: Expr; right: Expr }
  | { kind: "call"; fn: string; args: Expr[]; distinct?: boolean }
  | { kind: "in"; expr: Expr; list: Expr[]; negated: boolean }
  | { kind: "between"; expr: Expr; low: Expr; high: Expr; negated: boolean }
  | { kind: "isNull"; expr: Expr; negated: boolean }
  | { kind: "like"; expr: Expr; pattern: Expr; caseInsensitive: boolean; negated: boolean };

export interface SelectItem {
  expr: Expr;
  alias?: string;
}

export interface OrderItem {
  expr: Expr;
  dir: "ASC" | "DESC";
}

export interface SelectStatement {
  kind: "select";
  distinct: boolean;
  items: SelectItem[];
  from: string;
  where?: Expr;
  groupBy: Expr[];
  having?: Expr;
  orderBy: OrderItem[];
  limit?: number;
  offset?: number;
}

class Parser {
  private pos = 0;
  constructor(private readonly tokens: Token[]) {}

  private peek(offset = 0): Token {
    return this.tokens[this.pos + offset] ?? this.tokens[this.tokens.length - 1]!;
  }

  private advance(): Token {
    return this.tokens[this.pos++]!;
  }

  private matchKw(kw: string): boolean {
    const t = this.peek();
    if (t.type === "IDENT" && t.value.toUpperCase() === kw) {
      this.advance();
      return true;
    }
    return false;
  }

  private isKw(kw: string): boolean {
    const t = this.peek();
    return t.type === "IDENT" && t.value.toUpperCase() === kw;
  }

  private expect(type: Token["type"], label?: string): Token {
    const t = this.peek();
    if (t.type !== type) {
      throw new Error(`SQL parse error: expected ${label ?? type} at pos ${t.pos}, got "${t.value || t.type}"`);
    }
    return this.advance();
  }

  private expectKw(kw: string): void {
    if (!this.matchKw(kw)) {
      const t = this.peek();
      throw new Error(`SQL parse error: expected keyword ${kw} at pos ${t.pos}, got "${t.value || t.type}"`);
    }
  }

  parseSelect(): SelectStatement {
    this.expectKw("SELECT");
    const distinct = this.matchKw("DISTINCT");
    const items: SelectItem[] = [];
    do {
      const expr = this.parseExpr();
      let alias: string | undefined;
      if (this.matchKw("AS")) {
        alias = this.expect("IDENT", "column alias").value;
      } else if (
        this.peek().type === "IDENT" &&
        !["FROM", "WHERE", "GROUP", "HAVING", "ORDER", "LIMIT", "OFFSET"].includes(
          this.peek().value.toUpperCase()
        )
      ) {
        alias = this.advance().value;
      }
      items.push(alias ? { expr, alias } : { expr });
    } while (this.peek().type === "COMMA" && (this.advance(), true));

    this.expectKw("FROM");
    const from = this.expect("IDENT", "table name").value.toLowerCase();

    const where = this.matchKw("WHERE") ? this.parseExpr() : undefined;
    const groupBy: Expr[] = [];
    if (this.matchKw("GROUP")) {
      this.expectKw("BY");
      do {
        groupBy.push(this.parseExpr());
      } while (this.peek().type === "COMMA" && (this.advance(), true));
    }
    const having = this.matchKw("HAVING") ? this.parseExpr() : undefined;

    const orderBy: OrderItem[] = [];
    if (this.matchKw("ORDER")) {
      this.expectKw("BY");
      do {
        const expr = this.parseExpr();
        let dir: "ASC" | "DESC" = "ASC";
        if (this.matchKw("DESC")) dir = "DESC";
        else this.matchKw("ASC");
        orderBy.push({ expr, dir });
      } while (this.peek().type === "COMMA" && (this.advance(), true));
    }

    let limit: number | undefined;
    let offset: number | undefined;
    if (this.matchKw("LIMIT")) {
      limit = Math.max(0, Math.floor(Number(this.expect("NUMBER", "limit integer").value)));
    }
    if (this.matchKw("OFFSET")) {
      offset = Math.max(0, Math.floor(Number(this.expect("NUMBER", "offset integer").value)));
    }
    if (this.peek().type === "SEMI") this.advance();
    if (this.peek().type !== "EOF") {
      throw new Error(`SQL parse error: unexpected token "${this.peek().value}" at pos ${this.peek().pos}`);
    }

    return {
      kind: "select",
      distinct,
      items,
      from,
      ...(where ? { where } : {}),
      groupBy,
      ...(having ? { having } : {}),
      orderBy,
      ...(limit !== undefined ? { limit } : {}),
      ...(offset !== undefined ? { offset } : {}),
    };
  }

  private parseExpr(): Expr {
    return this.parseOr();
  }

  private parseOr(): Expr {
    let left = this.parseAnd();
    while (this.matchKw("OR")) {
      left = { kind: "binary", op: "OR", left, right: this.parseAnd() };
    }
    return left;
  }

  private parseAnd(): Expr {
    let left = this.parseNot();
    while (this.matchKw("AND")) {
      left = { kind: "binary", op: "AND", left, right: this.parseNot() };
    }
    return left;
  }

  private parseNot(): Expr {
    if (this.matchKw("NOT")) {
      return { kind: "unary", op: "NOT", expr: this.parseNot() };
    }
    return this.parseComparison();
  }

  private parseComparison(): Expr {
    const left = this.parseAdditive();

    if (this.matchKw("IS")) {
      const negated = this.matchKw("NOT");
      this.expectKw("NULL");
      return { kind: "isNull", expr: left, negated };
    }

    const negated = this.isKw("NOT") ? (this.advance(), true) : false;

    if (this.matchKw("IN")) {
      this.expect("LPAREN");
      const list: Expr[] = [];
      if (this.peek().type !== "RPAREN") {
        do {
          list.push(this.parseExpr());
        } while (this.peek().type === "COMMA" && (this.advance(), true));
      }
      this.expect("RPAREN");
      return { kind: "in", expr: left, list, negated };
    }

    if (this.matchKw("BETWEEN")) {
      const low = this.parseAdditive();
      this.expectKw("AND");
      const high = this.parseAdditive();
      return { kind: "between", expr: left, low, high, negated };
    }

    if (this.matchKw("LIKE")) {
      return { kind: "like", expr: left, pattern: this.parseAdditive(), caseInsensitive: false, negated };
    }
    if (this.matchKw("ILIKE")) {
      return { kind: "like", expr: left, pattern: this.parseAdditive(), caseInsensitive: true, negated };
    }
    if (negated) {
      throw new Error(`SQL parse error: unexpected NOT without IN/BETWEEN/LIKE at pos ${this.peek().pos}`);
    }

    const t = this.peek();
    if (t.type === "OP" && ["=", "!=", "<>", "<", "<=", ">", ">="].includes(t.value)) {
      this.advance();
      return { kind: "binary", op: t.value, left, right: this.parseAdditive() };
    }
    return left;
  }

  private parseAdditive(): Expr {
    let left = this.parseMultiplicative();
    while (this.peek().type === "OP" && ["+", "-", "||"].includes(this.peek().value)) {
      const op = this.advance().value;
      left = { kind: "binary", op, left, right: this.parseMultiplicative() };
    }
    return left;
  }

  private parseMultiplicative(): Expr {
    let left = this.parsePrimary();
    while (
      (this.peek().type === "STAR") ||
      (this.peek().type === "OP" && ["/", "%"].includes(this.peek().value))
    ) {
      const op = this.advance().value;
      left = { kind: "binary", op, left, right: this.parsePrimary() };
    }
    return left;
  }

  private parsePrimary(): Expr {
    const t = this.peek();
    if (t.type === "OP" && t.value === "-") {
      this.advance();
      return { kind: "unary", op: "-", expr: this.parsePrimary() };
    }
    if (t.type === "STAR") {
      this.advance();
      return { kind: "star" };
    }
    if (t.type === "NUMBER") {
      this.advance();
      return { kind: "literal", value: Number(t.value) };
    }
    if (t.type === "STRING") {
      this.advance();
      return { kind: "literal", value: t.value };
    }
    if (t.type === "LPAREN") {
      this.advance();
      const inner = this.parseExpr();
      this.expect("RPAREN");
      return inner;
    }
    if (t.type === "IDENT") {
      const up = t.value.toUpperCase();
      if (up === "NULL") { this.advance(); return { kind: "literal", value: null }; }
      if (up === "TRUE") { this.advance(); return { kind: "literal", value: true }; }
      if (up === "FALSE") { this.advance(); return { kind: "literal", value: false }; }

      let name = this.advance().value;
      if (this.peek().type === "LPAREN") {
        this.advance();
        const distinct = this.matchKw("DISTINCT");
        const args: Expr[] = [];
        if (this.peek().type !== "RPAREN") {
          do {
            args.push(this.parseExpr());
          } while (this.peek().type === "COMMA" && (this.advance(), true));
        }
        this.expect("RPAREN");
        return { kind: "call", fn: name.toUpperCase(), args, distinct };
      }
      while (this.peek().type === "DOT") {
        this.advance();
        name += "." + this.expect("IDENT", "nested field").value;
      }
      return { kind: "ident", name };
    }
    throw new Error(`SQL parse error: unexpected token "${t.value || t.type}" at pos ${t.pos}`);
  }
}

export function parseSql(query: string): SelectStatement {
  const tokens = tokenizeSql(query);
  return new Parser(tokens).parseSelect();
}
