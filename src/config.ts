/**
 * 설정 — 파싱/OCR/청킹 튜닝값(env 우선, 안전한 기본값).
 * 내부망 IP·시크릿은 포함하지 않는다(배포 시 env 로 주입).
 */
const env = process.env;
const num = (v: string | undefined, d: number): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

export const config = {
  // 이미지/스캔 PDF용 VLM OCR 엔드포인트(OpenAI 호환). 미설정 시 localhost.
  dgxSparkUrl: env.DGX_SPARK_URL || "http://localhost:8000",
  dgxSparkModel: env.DGX_SPARK_MODEL || "google/gemma-4-26B-A4B-it",

  // 추출 품질 게이트 — 페이지당 글자수 미만이면 '의심'(스캔/이미지 PDF 가능성) 경고
  ocrMinCharsPerPage: num(env.OCR_MIN_CHARS_PER_PAGE, 80),

  // 매뉴얼형 섹션 청킹 — 헤딩 섹션 단위 + overlap 서브분할
  manualChunkSize: num(env.MANUAL_CHUNK_SIZE, 900),
  manualChunkOverlap: num(env.MANUAL_CHUNK_OVERLAP, 150),
} as const;

export type AppConfig = typeof config;
