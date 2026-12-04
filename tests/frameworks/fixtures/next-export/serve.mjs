import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("./out/", import.meta.url));
const types = {
	".css": "text/css",
	".html": "text/html; charset=utf-8",
	".js": "text/javascript",
	".json": "application/json",
};

createServer(async (request, response) => {
	try {
		const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
		const file = resolve(root, pathname === "/" ? "index.html" : `.${pathname}`);
		const fromRoot = relative(root, file);
		if (isAbsolute(fromRoot) || fromRoot === ".." || fromRoot.startsWith(`..${sep}`)) {
			response.writeHead(404).end();
			return;
		}
		const contents = await readFile(file);
		response.writeHead(200, {
			"Content-Type": types[extname(file)] ?? "application/octet-stream",
		}).end(contents);
	} catch {
		response.writeHead(404).end();
	}
}).listen(Number(process.env.PORT), process.env.HOST);
