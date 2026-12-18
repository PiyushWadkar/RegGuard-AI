import { parseAndChunk } from "./src/services/parserService.js";

const code = `
const API_KEY = "secret-api-key";

function login(username, password) {
    console.log(password);
    return password;
}

class UserService {
    getUser() {
        return "user";
    }
}
`;

const result = parseAndChunk("test.js", code);

console.log("\n===== REGGUARD PARSER TEST =====\n");

console.log("Language:", result.language);
console.log("AST Parsed:", result.ast_parsed);
console.log("Syntax Error:", result.syntax_error);

console.log("\n===== CHUNKS =====\n");

console.log(result.chunks);