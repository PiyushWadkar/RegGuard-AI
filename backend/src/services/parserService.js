import Parser from "tree-sitter";
import JavaScript from "tree-sitter-javascript";

const LANGUAGE_BY_EXTENSION = {
  ".js": "javascript",
  ".jsx": "javascript",
  ".ts": "typescript",
  ".tsx": "typescript",
  ".py": "python",
  ".java": "java",
  ".sql": "sql",
  ".ddl": "sql",
  ".json": "json",
  ".yaml": "yaml",
  ".yml": "yaml",
  ".xml": "xml"
};

function extensionOf(name = "") {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot).toLowerCase() : "";
}

/*
 * Tree-sitter parser for JavaScript / JSX
 */
function parseJavaScriptWithTreeSitter(fileName, content) {
  const parser = new Parser();

  parser.setLanguage(JavaScript);

  const tree = parser.parse(content);
  const root = tree.rootNode;

  const chunks = [];

  for (const node of root.namedChildren) {
    const startLine = node.startPosition.row + 1;
    const endLine = node.endPosition.row + 1;

    chunks.push({
      chunk_id: `${fileName}::chunk${chunks.length + 1}`,
      name: getNodeName(node, chunks.length + 1),
      node_type: node.type,
      start_line: startLine,
      end_line: endLine,
      text: content
        .split(/\r?\n/)
        .slice(startLine - 1, endLine)
        .join("\n")
    });
  }

  if (!chunks.length) {
    chunks.push({
      chunk_id: `${fileName}::chunk1`,
      name: fileName,
      node_type: root.type,
      start_line: 1,
      end_line: content.split(/\r?\n/).length,
      text: content
    });
  }

  return {
    language: "javascript",
    ast_parsed: !root.hasError,
    syntax_error: root.hasError,
    chunks
  };
}

/*
 * Try to extract useful names from AST nodes.
 */
function getNodeName(node, index) {
  if (node.type === "function_declaration") {
    const nameNode = node.childForFieldName("name");
    if (nameNode) return nameNode.text;
  }

  if (node.type === "class_declaration") {
    const nameNode = node.childForFieldName("name");
    if (nameNode) return nameNode.text;
  }

  if (
    node.type === "lexical_declaration" ||
    node.type === "variable_declaration"
  ) {
    const declarator = node.namedChildren.find(
      (child) => child.type === "variable_declarator"
    );

    if (declarator) {
      const nameNode = declarator.childForFieldName("name");
      if (nameNode) return nameNode.text;
    }
  }

  return `${node.type}_${index}`;
}

/*
 * Existing regex-based fallback for languages
 * where Tree-sitter grammars are not installed yet.
 */
function chunkByBlocks(fileName, content, language) {
  const lines = content.split(/\r?\n/);
  const starts = [];

  const patterns = {
    typescript:
      /^\s*(?:export\s+)?(?:async\s+)?(?:function\s+([\w$]+)|(?:const|let|var)\s+([\w$]+)\s*=\s*(?:async\s*)?\(|class\s+([\w$]+)|interface\s+([\w$]+))/,

    python:
      /^\s*(?:async\s+)?(?:def|class)\s+([\w_]+)/,

    java:
      /^\s*(?:public|private|protected|static|final|abstract|synchronized|native|strictfp|\s)+\s*(?:class\s+)?([A-Za-z_$][\w$]*)\s*(?:\([^;]*\)|\{|extends|implements)/,

    sql:
      /^\s*(CREATE\s+(?:TABLE|VIEW|FUNCTION|PROCEDURE)|ALTER\s+TABLE|INSERT\s+INTO|UPDATE\s+|SELECT\s+)/i
  };

  const regex = patterns[language];

  if (regex) {
    lines.forEach((line, i) => {
      const match = line.match(regex);

      if (match) {
        starts.push({
          line: i,
          name:
            match.slice(1).find(Boolean) ||
            `${language}_unit_${starts.length + 1}`
        });
      }
    });
  }

  if (!starts.length) {
    return [
      {
        chunk_id: `${fileName}::chunk1`,
        name: fileName,
        node_type: "file",
        start_line: 1,
        end_line: lines.length,
        text: content
      }
    ];
  }

  return starts.map((start, index) => {
    const end =
      index + 1 < starts.length ? starts[index + 1].line : lines.length;

    return {
      chunk_id: `${fileName}::chunk${index + 1}`,
      name: start.name,
      node_type: language === "sql" ? "sql_statement" : "code_block",
      start_line: start.line + 1,
      end_line: end,
      text: lines.slice(start.line, end).join("\n")
    };
  });
}

export function parseAndChunk(fileName, content) {
  const extension = extensionOf(fileName);

  const language = LANGUAGE_BY_EXTENSION[extension] || null;

  /*
   * Use real Tree-sitter AST parsing for JavaScript and JSX.
   */
  if (language === "javascript") {
    return parseJavaScriptWithTreeSitter(fileName, content);
  }

  /*
   * Keep the existing fallback mechanism for other languages.
   */
  const chunks = chunkByBlocks(fileName, content, language);

  return {
    language,
    ast_parsed: false,
    syntax_error: false,
    chunks
  };
}