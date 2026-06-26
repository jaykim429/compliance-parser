# kordoc-parsing

한국 공문서(HWP·HWPX·HWP3·HWPML·PDF·DOCX·XLS·XLSX)를
**파싱 → 구조 기반 청킹 → blocks→HTML 복원**까지 처리하는 경량 라이브러리.
[kordoc](https://www.npmjs.com/package/kordoc)의 중간표현(IRBlock)을 활용한다.

> 규제/내규 검색(RAG)·문서 복원 용도로 분리한 모듈. 매칭·LLM·DB 의존성 없음.

## 무엇을 하나

| 기능 | 함수 | 설명 |
|---|---|---|
| 파싱 | `parseDocument(buffer, filename)` | 파일 → `{ markdown, blocks, outline, title, warnings, lowQuality }`. 스캔 PDF는 VLM OCR 폴백. |
| 청킹 | `manualToChunks(buffer, filename, id)` | 매뉴얼/지침/규정전문을 **헤딩 섹션 단위**로 청킹(조 단위 보정·표 선형화·overlap). |
| 컨텍스트 확장 | `expandContext(chunks, id)` | 매칭 청크 → **섹션 전문 + 인접 청크 원문**(주변부 원문 복원). |
| 복원 렌더 | `renderBlocksToHtml(blocks)` | blocks → HTML(**표 병합·너비·테두리**, 헤딩/스타일/이미지 보존). |

## 설계 포인트

- **구조 기반 청킹**: 고정 글자수 슬라이딩이 아니라 헤딩(제N장/제N조/섹션) 단위. 각 청크에 섹션 경로를 컨텍스트로 부착 → 임베딩 recall↑.
- **조문 보정**: kordoc가 조문을 heading 으로 과분류해도 본문이 유실되지 않게 방출하고, `제N조(…)` 라벨에 본문을 흡수해 조 단위로 복원.
- **표 선형화**: 표를 `헤더=값` 행으로 펴서 임베딩 가능하게(검색용). 복원 렌더에서는 실제 `<table>`로 병합셀까지 복원.
- **임베딩이 약해도**: 키워드(BM25 등)로 찾고 `expandContext`로 주변부 원문을 함께 제공해 매칭 보완.
- **폐쇄망 안전**: 외부 IP/시크릿 미포함(OCR 엔드포인트는 env). 이미지는 data URI 임베드.

## 설치 · 실행

```bash
npm install
# 데모: 파싱 결과 마크다운
npm run demo -- ./sample.hwp
# 섹션 청크(JSON)
npm run demo -- ./sample.pdf --chunks
# blocks→HTML 복원(파일 옆에 .restored.html)
npm run demo -- ./sample.hwp --html
npm run typecheck
```

스캔(이미지) PDF OCR을 쓰려면 OpenAI 호환 VLM 엔드포인트를 env 로 지정:

```bash
DGX_SPARK_URL=http://<vlm-host>:8000 DGX_SPARK_MODEL=google/gemma-... npm run demo -- scan.pdf
```

## 설정(env)

| 키 | 기본 | 설명 |
|---|---|---|
| `DGX_SPARK_URL` | `http://localhost:8000` | VLM OCR(OpenAI 호환) |
| `DGX_SPARK_MODEL` | `google/gemma-4-26B-A4B-it` | OCR 모델 |
| `OCR_MIN_CHARS_PER_PAGE` | `80` | 추출 품질 게이트(미만이면 경고) |
| `MANUAL_CHUNK_SIZE` | `900` | 섹션 청크 최대 글자 |
| `MANUAL_CHUNK_OVERLAP` | `150` | 서브분할 겹침 |

## API 예시

```ts
import { parseDocument, manualToChunks, expandContext, renderBlocksToHtml } from "kordoc-parsing";

const buf = await readFile("규정전문.pdf");
const doc = await parseDocument(buf, "규정전문.pdf");        // markdown + blocks + outline
const chunks = await manualToChunks(buf, "규정전문.pdf", 12); // 섹션 청크
const ctx = expandContext(chunks, chunks[10].id);            // 섹션 전문 + 인접
const html = renderBlocksToHtml(doc.blocks, { title: doc.title }); // 복원 HTML
```
