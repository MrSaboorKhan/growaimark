// Creates the SQL needed to add an admin user. Run:  node scripts/create-admin.mjs
// The password is typed here, hashed on your computer, and never saved or sent anywhere.
import readline from "node:readline";
import { webcrypto, randomUUID } from "node:crypto";

const ITERATIONS = 100_000; // must match lib/password.ts (Cloudflare Workers limit)

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.stdoutMuted = false;
    rl._writeToOutput = function (text) {
      if (rl.stdoutMuted && text !== question) rl.output.write("*");
      else rl.output.write(text);
    };
    rl.question(question, (answer) => {
      rl.output.write("\n");
      rl.close();
      resolve(answer);
    });
    rl.stdoutMuted = hidden;
  });
}

const b64 = (bytes) => Buffer.from(bytes).toString("base64");
const sqlText = (value) => `'${String(value).replace(/'/g, "''")}'`;

async function hashPassword(password) {
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const key = await webcrypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await webcrypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS }, key, 256);
  return `pbkdf2-sha256$${ITERATIONS}$${b64(salt)}$${b64(new Uint8Array(bits))}`;
}

const name = (await ask("Your name: ")).trim();
const email = (await ask("Admin email: ")).trim().toLowerCase();
const password = await ask("Password (at least 12 characters, hidden): ", true);
const again = await ask("Type the password again: ", true);

if (name.length < 2) throw new Error("Please enter a name.");
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("That email does not look valid.");
if (password.length < 12) throw new Error("The password must be at least 12 characters.");
if (password !== again) throw new Error("The two passwords do not match.");

const hash = await hashPassword(password);
const sql =
  `INSERT INTO users (id, email, name, password_hash, role_id) VALUES (` +
  `${sqlText(randomUUID())}, ${sqlText(email)}, ${sqlText(name)}, ${sqlText(hash)}, ` +
  `(SELECT id FROM roles WHERE name = 'admin'));`;

console.log("\nCopy everything between the lines and run it in the D1 console:\n");
console.log("-----------------------------------------------------------------");
console.log(sql);
console.log("-----------------------------------------------------------------");
console.log("\nThe SQL contains a scrambled hash, not your password. Do not share the password.");
