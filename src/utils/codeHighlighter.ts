export type CodeTokenType =
  | 'plain'
  | 'keyword'
  | 'string'
  | 'comment'
  | 'number'
  | 'operator';

export interface CodeToken {
  type: CodeTokenType;
  value: string;
}

const KEYWORDS = new Set([
  // SQL
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'INNER', 'GROUP', 'BY', 'ORDER',
  'HAVING', 'WITH', 'AS', 'OVER', 'PARTITION', 'CASE', 'WHEN', 'THEN', 'ELSE',
  'END', 'CREATE', 'TABLE', 'INSERT', 'INTO', 'VALUES', 'ON', 'CONFLICT',
  'DO', 'UPDATE', 'SET', 'DISTINCT', 'AND', 'OR', 'NOT', 'NULL', 'INTERVAL',
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'LAG', 'LEAD', 'COALESCE', 'DATE_TRUNC',
  // Python / JS / PHP
  'def', 'class', 'return', 'import', 'from', 'as', 'if', 'elif', 'else',
  'for', 'in', 'with', 'try', 'except', 'raise', 'async', 'await', 'const',
  'let', 'function', 'export', 'true', 'false', 'None', 'True', 'False',
  'public', 'private', 'use', 'namespace', 'new', 'fn', 'resource', 'provider',
]);

export function tokenizeCodeLine(line: string, language: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const lowerLang = language.toLowerCase();

  // Line comments
  const commentPrefix =
    lowerLang === 'sql' ? '--' : lowerLang === 'python' || lowerLang === 'yaml' || lowerLang === 'bash' || lowerLang === 'hcl' || lowerLang === 'terraform' ? '#' : '//';

  let i = 0;
  while (i < line.length) {
    if (line.slice(i, i + commentPrefix.length) === commentPrefix) {
      tokens.push({ type: 'comment', value: line.slice(i) });
      break;
    }

    const ch = line[i];

    // String literal (' or ")
    if (ch === "'" || ch === '"') {
      const quote = ch;
      let j = i + 1;
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\') j += 1;
        j += 1;
      }
      tokens.push({ type: 'string', value: line.slice(i, j + 1) });
      i = j + 1;
      continue;
    }

    // Number literal
    if (/\d/.test(ch) && (i === 0 || !/[a-zA-Z_]/.test(line[i - 1]))) {
      let j = i + 1;
      while (j < line.length && /[\d._]/.test(line[j])) j += 1;
      tokens.push({ type: 'number', value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Identifier or Keyword
    if (/[a-zA-Z_$]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[a-zA-Z0-9_$]/.test(line[j])) j += 1;
      const word = line.slice(i, j);
      const isKeyword =
        KEYWORDS.has(word) ||
        (lowerLang === 'sql' && KEYWORDS.has(word.toUpperCase()));
      tokens.push({ type: isKeyword ? 'keyword' : 'plain', value: word });
      i = j;
      continue;
    }

    // Operators / Punctuation
    if (/[=<>!+\-*/|&:]/.test(ch)) {
      tokens.push({ type: 'operator', value: ch });
      i += 1;
      continue;
    }

    // Plain whitespace / other
    let j = i + 1;
    while (
      j < line.length &&
      !/['"\d a-zA-Z_$=<>!+\-*/|&:]/.test(line[j]) &&
      line.slice(j, j + commentPrefix.length) !== commentPrefix
    ) {
      j += 1;
    }
    tokens.push({ type: 'plain', value: line.slice(i, j) });
    i = j;
  }

  return tokens;
}
