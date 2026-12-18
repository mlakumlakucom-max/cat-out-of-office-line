import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The cat has seized the inbox: knocked the mail off the desk, claimed the
// keyboard as a bed, and set snack delivery as the only return condition.
const line =
  "Auto-reply from the cat: my human is on vacation, your email has been knocked off the desk, and I'm napping on the keyboard until snacks return.";

function validate(text: string): void {
  if (text !== text.trim() || !text) {
    throw new Error("line must be non-empty with no leading/trailing whitespace");
  }
  if (/[\r\n\t]/.test(text) || /[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error("line must be exactly one line with no control characters");
  }
  // Reject URLs, bare domains, and email addresses — no links of any kind.
  if (/https?:\/\/|www\.|\b[\w-]+\.(com|net|org|io|co|me|fun)\b|\S+@\S+/i.test(text)) {
    throw new Error("line must not contain links");
  }
  const total = Buffer.byteLength(text, "utf8") + 1; // + trailing newline
  if (total > 200) throw new Error(`line plus newline is ${total} bytes, over the 200 cap`);
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words < 8 || words > 35) throw new Error(`word count out of range: ${words}`);
  if (!/[.!?]$/.test(text)) throw new Error("line should end with sentence punctuation");
}

validate(line);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(process.cwd(), "out");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), line + "\n", "utf8");
console.log(line);
console.log(`characters including newline: ${line.length + 1}`);
