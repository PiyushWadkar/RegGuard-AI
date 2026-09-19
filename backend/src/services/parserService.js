const LANGUAGE_BY_EXTENSION = {
  ".js": "javascript", ".jsx": "javascript", ".ts": "typescript", ".tsx": "typescript",
  ".py": "python", ".java": "java", ".sql": "sql", ".ddl": "sql",
  ".json": "json", ".yaml": "yaml", ".yml": "yaml", ".xml": "xml"
};

function extensionOf(name = "") {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot).toLowerCase() : "";
}

function chunkByBlocks(fileName, content, language) {
  const lines = content.split(/\r?\n/);
  const starts = [];
  const patterns = {
    javascript: /^\s*(?:export\s+)?(?:async\s+)?(?:function\s+([\w$]+)|(?:const|let|var)\s+([\w$]+)\s*=\s*(?:async\s*)?\(|class\s+([\w$]+))/,
    typescript: /^\s*(?:export\s+)?(?:async\s+)?(?:function\s+([\w$]+)|(?:const|let|var)\s+([\w$]+)\s*=\s*(?:async\s*)?\(|class\s+([\w$]+)|interface\s+([\w$]+))/,
    python: /^\s*(?:async\s+)?(?:def|class)\s+([\w_]+)/,
    java: /^\s*(?:public|private|protected|static|final|abstract|synchronized|native|strictfp|\s)+\s*(?:class\s+)?([A-Za-z_$][\w$]*)\s*(?:\([^;]*\)|\{|extends|implements)/,
    sql: /^\s*(CREATE\s+(?:TABLE|VIEW|FUNCTION|PROCEDURE)|ALTER\s+TABLE|INSERT\s+INTO|UPDATE\s+|SELECT\s+)/i
  };
  const regex = patterns[language];
  if (regex) {
    lines.forEach((line, i) => {
      const m = line.match(regex);
      if (m) starts.push({ line: i, name: m.slice(1).find(Boolean) || `${language}_unit_${starts.length + 1}` });
    });
  }
  if (!starts.length) return [{ chunk_id: `${fileName}::chunk1`, name: fileName, node_type: "file", start_line: 1, text: content }];
  return starts.map((s, idx) => {
    const end = idx + 1 < starts.length ? starts[idx + 1].line : lines.length;
    return {
      chunk_id: `${fileName}::chunk${idx + 1}`,
      name: s.name,
      node_type: language === "sql" ? "sql_statement" : "code_block",
      start_line: s.line + 1,
      text: lines.slice(s.line, end).join("\n")
    };
  });
}

export function parseAndChunk(fileName, content) {
  const language = LANGUAGE_BY_EXTENSION[extensionOf(fileName)] || null;
  const chunks = chunkByBlocks(fileName, content, language);
  return { language, ast_parsed: Boolean(language && !["json", "yaml", "xml"].includes(language)), chunks };
}
