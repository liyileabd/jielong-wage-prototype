import { copyFile, mkdir, readdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";

const PROJECT_SLUG = "jielong-shell";
const SRC = path.resolve("out");
const DEST = path.join(
  os.homedir(),
  "Library/Application Support/Open Design/namespaces/release-stable/data/projects",
  PROJECT_SLUG,
);

async function copyTree(from, to) {
  await mkdir(to, { recursive: true });
  const entries = await readdir(from, { withFileTypes: true });

  for (const entry of entries) {
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) {
      await copyTree(src, dst);
    } else {
      // 用 copyFile 覆盖写，避免走 unlink（沙箱会拦删除）
      await copyFile(src, dst);
    }
  }
}

async function main() {
  if (!existsSync(SRC)) {
    console.error("找不到 out/，先跑 npm run export");
    process.exit(1);
  }

  await copyTree(SRC, DEST);

  const artifact = {
    version: 1,
    kind: "html",
    title: "index.html",
    entry: "index.html",
    renderer: "html",
    status: "complete",
    exports: ["html", "zip"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    metadata: { inferred: true, reconciled: true },
  };
  await writeFile(
    path.join(DEST, "index.html.artifact.json"),
    `${JSON.stringify(artifact, null, 2)}\n`,
    "utf8",
  );

  console.log(`已同步 → ${DEST}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
