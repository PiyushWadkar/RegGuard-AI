import Parser from "tree-sitter";
import JavaScript from "tree-sitter-javascript";

const parser = new Parser();
parser.setLanguage(JavaScript);

const code = `
const API_KEY = "secret-api-key";

function login(username, password) {
    console.log(password);
    return password;
}

const result = login("admin", "1234");
`;

const tree = parser.parse(code);

console.log("\n===== TREE-SITTER TEST =====\n");
console.log("Root node:", tree.rootNode.type);
console.log("Has syntax errors:", tree.rootNode.hasError);

console.log("\n===== AST =====\n");
console.log(tree.rootNode.toString());
