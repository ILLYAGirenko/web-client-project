import { copyFile } from "node:fs/promises";

await copyFile(new URL("../api/db.seed.json", import.meta.url), new URL("../api/db.json", import.meta.url));
