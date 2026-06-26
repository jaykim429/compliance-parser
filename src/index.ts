/**
 * kordoc-parsing — 한국 공문서 파싱 + 구조 기반 청킹 + blocks→HTML 복원.
 *
 * 공개 API:
 *  - parseDocument(buffer, filename)        파일 → { markdown, blocks, outline, ... }
 *  - manualToChunks(buffer, filename, id)   매뉴얼형 → 섹션 청크[]
 *  - expandContext(chunks, id)              매칭 청크 → 섹션 전문 + 인접 원문
 *  - renderBlocksToHtml(blocks, opts)       blocks → 충실 복원 HTML
 *  - 텍스트 유틸(normalizeMarkdown, pickTitle …)
 */
export { parseDocument } from "./parse-document";
export type { ParsedDoc } from "./parse-document";

export { manualToChunks, expandContext } from "./manual-chunk";
export type { ManualChunk } from "./manual-chunk";

export { renderBlocksToHtml } from "./render-blocks";
export type { RenderOptions } from "./render-blocks";

export { normalizeMarkdown, pickTitle, cleanFilename, titleFromContent } from "./doc-text";

export { config } from "./config";
export type { AppConfig } from "./config";
