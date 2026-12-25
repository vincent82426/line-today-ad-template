// Run locally. Only the sealed file belongs in the published site.
import { randomBytes, subtle } from "node:crypto";
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const [, , command, directory] = process.argv;
if (!directory || !["unpack", "pack", "new-link"].includes(command)) {
  throw new Error("Usage: node tools/editor.mjs unpack|pack|new-link <private-directory>");
}
const root = realpathSync(dirname(fileURLToPath(import.meta.url)) + "/..");
const working = realpathSync(directory);
if (working === root || working.startsWith(root + sep)) {
  throw new Error("Keep the private directory outside the repository.");
}

const bundle = join(root, "editor.bin");
const link = join(working, "link.txt");
const markup = join(working, "editor.html");
const script = join(working, "app.js");
const fresh = command === "new-link";
const secret = fresh ? randomBytes(32).toString("hex")
  : readFileSync(link, "utf8").trim().match(/#k=([a-f0-9]{64})$/)?.[1];
if (!secret) throw new Error("Expected a complete access link in link.txt.");
const key = await subtle.importKey("raw", Buffer.from(secret, "hex"), "AES-GCM", false, ["encrypt", "decrypt"]);

// Authenticate the existing version first so a mistaken key cannot replace a working link.
let editor;
if (!fresh) {
  const data = readFileSync(bundle);
  const plain = await subtle.decrypt({ name: "AES-GCM", iv: data.subarray(0, 12) }, key, data.subarray(12));
  editor = JSON.parse(Buffer.from(plain).toString("utf8"));
}

const exclusive = { flag: "wx", mode: 0o600 };
if (command === "unpack") {
  writeFileSync(markup, editor.html, exclusive);
  writeFileSync(script, editor.js, exclusive);
} else {
  const source = { html: readFileSync(markup, "utf8"), js: readFileSync(script, "utf8") };
  const iv = randomBytes(12);
  const encrypted = await subtle.encrypt({ name: "AES-GCM", iv }, key, Buffer.from(JSON.stringify(source)));
  if (fresh) {
    const site = "https://vincent82426.github.io/line-today-ad-template/?v=21";
    writeFileSync(link, site + "#k=" + secret + "\n", exclusive);
  }
  writeFileSync(bundle, Buffer.concat([iv, Buffer.from(encrypted)]));
}
