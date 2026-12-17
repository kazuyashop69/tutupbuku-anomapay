// Zero-dependency static server for the demo website.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dir = dirname(fileURLToPath(import.meta.url));
const port = process.env.PORT || 4173;
createServer(async (req, res) => {
  try {
    const html = await readFile(join(dir, "index.html"));
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
  } catch {
    res.writeHead(404); res.end("not found");
  }
}).listen(port, () => console.log(`TutupBuku demo at http://localhost:${port}`));
