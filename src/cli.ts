#!/usr/bin/env node
/**
 * 데모 CLI — 파일을 파싱/청킹/복원해 출력.
 *   tsx src/cli.ts <file> [--md|--chunks|--html]
 *     --md      마크다운(기본)
 *     --chunks  매뉴얼형 섹션 청크(JSON)
 *     --html    blocks→HTML 복원(파일 옆에 .restored.html 저장)
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseDocument } from "./parse-document";
import { manualToChunks } from "./manual-chunk";
import { renderBlocksToHtml } from "./render-blocks";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith("--"));
  const mode = args.find((a) => a.startsWith("--"))?.slice(2) ?? "md";
  if (!file) {
    console.error("usage: tsx src/cli.ts <file> [--md|--chunks|--html]");
    process.exit(1);
  }
  const buf = readFileSync(file);
  const name = path.basename(file);

  if (mode === "chunks") {
    const chunks = await manualToChunks(buf, name, 0);
    console.log(`# ${chunks.length} chunks (${new Set(chunks.map((c) => c.sectionId)).size} sections)`);
    console.log(JSON.stringify(chunks, null, 2));
  } else if (mode === "html") {
    const doc = await parseDocument(buf, name);
    const html = renderBlocksToHtml(doc.blocks, { title: doc.title || name });
    const out = file.replace(/\.[^.]+$/, "") + ".restored.html";
    writeFileSync(out, html, "utf-8");
    console.log(`wrote ${out} (${doc.blocks.length} blocks → ${html.length} chars)`);
  } else {
    const doc = await parseDocument(buf, name);
    console.log(doc.markdown);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
