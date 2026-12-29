export type CodeLang = "tree" | "json" | "css" | "ts" | "env" | "plain";

export type CodeTokenType =
  | "plain"
  | "comment"
  | "keyword"
  | "string"
  | "key"
  | "num"
  | "tree"
  | "dir"
  | "atrule";

export interface CodeToken {
  type: CodeTokenType;
  text: string;
}

const TS_KEYWORDS = new Set([
  "import",
  "export",
  "from",
  "const",
  "let",
  "var",
  "function",
  "async",
  "await",
  "return",
  "type",
  "interface",
  "if",
  "else",
  "try",
  "catch",
  "finally",
  "throw",
  "new",
  "true",
  "false",
  "null",
  "undefined",
  "as",
  "default",
  "satisfies",
  "extends",
  "implements",
  "readonly",
  "switch",
  "case",
  "break",
]);

const JSON_KEYWORDS = new Set(["true", "false", "null"]);

export function detectCodeLang(label?: string, code?: string): CodeLang {
  const hint = (label ?? "").toLowerCase();
  const sample = code ?? "";

  if (
    hint.includes("template") ||
    hint.includes("tree") ||
    sample.includes("├──") ||
    sample.includes("└──")
  ) {
    return "tree";
  }
  if (hint.includes(".json")) return "json";
  if (hint.includes(".css")) return "css";
  if (hint.includes(".env")) return "env";
  if (
    hint.includes(".ts") ||
    hint.includes(".tsx") ||
    hint.includes("google fonts") ||
    hint.includes("line seed") ||
    hint.includes("proxy") ||
    hint.includes("api") ||
    hint.includes("viewport") ||
    hint.includes("motion") ||
    hint.includes("tailwind")
  ) {
    if (
      hint.includes("tailwind") &&
      (sample.includes("@import") || sample.includes("@theme") || sample.includes("@custom-variant"))
    ) {
      return "css";
    }
    return "ts";
  }

  if (/^\s*[\{\[]/.test(sample) && /"\w+"\s*:/.test(sample)) return "json";
  if (/^\s*(@import|@theme|@custom-variant|@media|:root\s*\{)/m.test(sample)) return "css";
  if (/^\s*(import |export |const |interface |type |function )/m.test(sample)) return "ts";

  return "plain";
}

function pushToken(out: CodeToken[], type: CodeTokenType, text: string) {
  if (!text) return;
  const prev = out[out.length - 1];
  if (prev && prev.type === type) {
    prev.text += text;
  } else {
    out.push({ type, text });
  }
}

function tokenizeTreeLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const commentIdx = line.indexOf("#");
  const main = commentIdx === -1 ? line : line.slice(0, commentIdx);
  const comment = commentIdx === -1 ? "" : line.slice(commentIdx);

  // Leading indentation & box-drawing connectors
  const match = main.match(/^([\s│├└─┬┴┼┌┐┘]*)(.*)$/);
  const prefix = match?.[1] ?? "";
  const rest = match?.[2] ?? main;

  if (prefix) {
    let buf = "";
    let bufType: CodeTokenType = "plain";
    for (const ch of prefix) {
      const nextType: CodeTokenType = /[│├└─┬┴┼┌┐┘]/.test(ch) ? "tree" : "plain";
      if (buf && nextType !== bufType) {
        pushToken(tokens, bufType, buf);
        buf = "";
      }
      bufType = nextType;
      buf += ch;
    }
    pushToken(tokens, bufType, buf);
  }

  if (rest) {
    const bodyMatch = rest.match(/^(\S+)(\s*)$/);
    if (bodyMatch) {
      const entry = bodyMatch[1];
      const trail = bodyMatch[2];
      pushToken(tokens, entry.endsWith("/") ? "dir" : "plain", entry);
      pushToken(tokens, "plain", trail);
    } else {
      pushToken(tokens, rest.trimEnd().endsWith("/") ? "dir" : "plain", rest);
    }
  }

  if (comment) {
    pushToken(tokens, "comment", comment);
  }

  return tokens;
}

function tokenizeJsonLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let i = 0;

  while (i < line.length) {
    const ch = line[i];

    // String (check if followed by optional whitespace + colon -> key)
    if (ch === '"') {
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === "\\") {
          j += 2;
          continue;
        }
        if (line[j] === '"') {
          j += 1;
          break;
        }
        j += 1;
      }
      const str = line.slice(i, j);
      const after = line.slice(j);
      const isKey = /^\s*:/.test(after);
      pushToken(tokens, isKey ? "key" : "string", str);
      i = j;
      continue;
    }

    // Number
    if (/[-\d]/.test(ch)) {
      const numMatch = line.slice(i).match(/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/);
      if (numMatch) {
        pushToken(tokens, "num", numMatch[0]);
        i += numMatch[0].length;
        continue;
      }
    }

    // Keywords (true, false, null)
    if (/[a-z]/.test(ch)) {
      const wordMatch = line.slice(i).match(/^[a-z]+/);
      if (wordMatch) {
        const w = wordMatch[0];
        pushToken(tokens, JSON_KEYWORDS.has(w) ? "keyword" : "plain", w);
        i += w.length;
        continue;
      }
    }

    pushToken(tokens, "plain", ch);
    i += 1;
  }

  return tokens;
}

function tokenizeCssLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let i = 0;
  let seenColon = false;

  while (i < line.length) {
    const ch = line[i];

    // Block comment /* ... */
    if (ch === "/" && line[i + 1] === "*") {
      const end = line.indexOf("*/", i + 2);
      const stop = end === -1 ? line.length : end + 2;
      pushToken(tokens, "comment", line.slice(i, stop));
      i = stop;
      continue;
    }

    // Strings
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === "\\") {
          j += 2;
          continue;
        }
        if (line[j] === ch) {
          j += 1;
          break;
        }
        j += 1;
      }
      pushToken(tokens, "string", line.slice(i, j));
      i = j;
      continue;
    }

    // At-rule
    if (ch === "@") {
      const atMatch = line.slice(i).match(/^@[a-zA-Z-]+/);
      if (atMatch) {
        pushToken(tokens, "atrule", atMatch[0]);
        i += atMatch[0].length;
        continue;
      }
    }

    // Custom property (--foo-bar)
    if (ch === "-" && line[i + 1] === "-") {
      const varMatch = line.slice(i).match(/^--[a-zA-Z0-9_-]+/);
      if (varMatch) {
        pushToken(tokens, "key", varMatch[0]);
        i += varMatch[0].length;
        continue;
      }
    }

    // Hex color
    if (ch === "#") {
      const hexMatch = line.slice(i).match(/^#[0-9a-fA-F]{3,8}\b/);
      if (hexMatch) {
        pushToken(tokens, "num", hexMatch[0]);
        i += hexMatch[0].length;
        continue;
      }
    }

    // Property name before colon (start of declaration)
    if (!seenColon && /[a-zA-Z-]/.test(ch)) {
      const propMatch = line.slice(i).match(/^[a-zA-Z-]+(?=\s*:)/);
      if (propMatch && !line.slice(0, i).trim().includes("{")) {
        const prefixTrim = line.slice(0, i).trim();
        if (prefixTrim === "" || prefixTrim.endsWith(";") || prefixTrim.endsWith("{")) {
          pushToken(tokens, "key", propMatch[0]);
          i += propMatch[0].length;
          continue;
        }
      }
    }

    if (ch === ":") seenColon = true;
    if (ch === ";") seenColon = false;

    // Numbers with optional CSS units
    if (/\d/.test(ch) || (ch === "." && /\d/.test(line[i + 1] ?? ""))) {
      const prevCh = line[i - 1] ?? "";
      if (!/[a-zA-Z_-]/.test(prevCh)) {
        const numMatch = line
          .slice(i)
          .match(/^(?:\d+\.\d+|\d+|\.\d+)(?:px|rem|em|dvh|svh|lvh|vh|vw|ms|s|deg|fr|ch|%)?\b/);
        if (numMatch) {
          pushToken(tokens, "num", numMatch[0]);
          i += numMatch[0].length;
          continue;
        }
      }
    }

    pushToken(tokens, "plain", ch);
    i += 1;
  }

  return tokens;
}

function tokenizeEnvLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const trimmed = line.trimStart();

  if (trimmed.startsWith("#")) {
    const leadLen = line.length - trimmed.length;
    if (leadLen > 0) pushToken(tokens, "plain", line.slice(0, leadLen));
    pushToken(tokens, "comment", trimmed);
    return tokens;
  }

  const eqIdx = line.indexOf("=");
  if (eqIdx > 0) {
    const keyPart = line.slice(0, eqIdx);
    if (/^\s*[A-Z0-9_]+\s*$/i.test(keyPart)) {
      pushToken(tokens, "key", keyPart);
      pushToken(tokens, "plain", "=");
      const val = line.slice(eqIdx + 1);
      const hashIdx = val.indexOf(" #");
      if (hashIdx !== -1) {
        pushToken(tokens, "string", val.slice(0, hashIdx));
        pushToken(tokens, "comment", val.slice(hashIdx));
      } else {
        pushToken(tokens, "string", val);
      }
      return tokens;
    }
  }

  pushToken(tokens, "plain", line);
  return tokens;
}

function tokenizeTsLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let i = 0;

  while (i < line.length) {
    const ch = line[i];

    // Single-line comment // (skip http:// and https://)
    if (ch === "/" && line[i + 1] === "/" && line[i - 1] !== ":") {
      pushToken(tokens, "comment", line.slice(i));
      break;
    }

    // Block comment /* ... */
    if (ch === "/" && line[i + 1] === "*") {
      const end = line.indexOf("*/", i + 2);
      const stop = end === -1 ? line.length : end + 2;
      pushToken(tokens, "comment", line.slice(i, stop));
      i = stop;
      continue;
    }

    // Strings & template literals
    if (ch === '"' || ch === "'" || ch === "`") {
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === "\\") {
          j += 2;
          continue;
        }
        if (line[j] === ch) {
          j += 1;
          break;
        }
        j += 1;
      }
      pushToken(tokens, "string", line.slice(i, j));
      i = j;
      continue;
    }

    // Hex literals / colors
    if (ch === "#") {
      const hexMatch = line.slice(i).match(/^#[0-9a-fA-F]{3,8}\b/);
      if (hexMatch) {
        pushToken(tokens, "num", hexMatch[0]);
        i += hexMatch[0].length;
        continue;
      }
    }

    // Numbers
    if (/\d/.test(ch) && !/[a-zA-Z0-9_$]/.test(line[i - 1] ?? "")) {
      const numMatch = line.slice(i).match(/^\d+(?:\.\d+)?\b/);
      if (numMatch) {
        pushToken(tokens, "num", numMatch[0]);
        i += numMatch[0].length;
        continue;
      }
    }

    // Identifiers / keywords
    if (/[a-zA-Z_$]/.test(ch)) {
      const idMatch = line.slice(i).match(/^[a-zA-Z_$][a-zA-Z0-9_$]*/);
      if (idMatch) {
        const word = idMatch[0];
        pushToken(tokens, TS_KEYWORDS.has(word) ? "keyword" : "plain", word);
        i += word.length;
        continue;
      }
    }

    pushToken(tokens, "plain", ch);
    i += 1;
  }

  return tokens;
}

export function tokenizeLine(line: string, lang: CodeLang): CodeToken[] {
  if (!line) return [];
  switch (lang) {
    case "tree":
      return tokenizeTreeLine(line);
    case "json":
      return tokenizeJsonLine(line);
    case "css":
      return tokenizeCssLine(line);
    case "env":
      return tokenizeEnvLine(line);
    case "ts":
      return tokenizeTsLine(line);
    default:
      return [{ type: "plain", text: line }];
  }
}
