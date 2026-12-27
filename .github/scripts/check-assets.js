// Verifica que los archivos locales referenciados en HTML/CSS existan con el
// mismo uso de mayúsculas (los servidores Linux distinguen mayúsculas).
const fs = require("fs");
const path = require("path");

// Carpeta a revisar: la que se pase como argumento (p. ej. _site) o la raíz del repo.
const root = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(__dirname, "..", "..");
const skip = new Set([
  "node_modules",
  ".git",
  ".github",
  ".venv",
  "python",
  "prompts",
  "_site",
]);
const files = [];

(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(html|css)$/i.test(entry.name)) files.push(full);
  }
})(root);

function existsExact(target) {
  const rel = path.relative(root, target);
  let current = root;
  for (const part of rel.split(path.sep)) {
    if (!fs.existsSync(current) || !fs.readdirSync(current).includes(part))
      return false;
    current = path.join(current, part);
  }
  return true;
}

const refPattern =
  /(?:src|href|poster|url\()\s*=?\s*["']?([^"')\s#?]+\.(?:webp|png|jpe?g|svg|mp4|css|js|html|json|vtt|txt))/gi;
let missing = 0;

for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(refPattern)) {
    const ref = match[1];
    if (/^(https?:)?\/\//i.test(ref) || ref.startsWith("data:")) continue;
    const target = ref.startsWith("/")
      ? path.join(root, ref)
      : path.resolve(path.dirname(file), ref);
    if (!existsExact(target)) {
      missing += 1;
      console.error(`${path.relative(root, file)}: no existe ${ref}`);
    }
  }
}

if (missing) {
  console.error(`\n${missing} referencia(s) rota(s).`);
  process.exit(1);
}
console.log(`Revisados ${files.length} archivos: sin referencias rotas.`);
