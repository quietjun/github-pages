# 🎨 Visual Explainer — Style & Prompt Engineering Reference

`SKILL.md` 2단계에서 `image-generator`에 전달할 정밀 프롬프트를 설계할 때 참조하는 스타일별·옵션별 상세 규격서입니다.

---

## 1. 공통 프롬프트 구조 (400~800단어 권장)

모든 이미지 브리프는 아래 7개 섹션을 빠짐없이 포함하도록 구성한다:

1. **Format & Aspect Ratio**: `16:9 widescreen` (기본) 또는 `4:5 vertical infographic`, resolution sharp & print-ready
2. **Visual Style & Draw Level**: 아래 6종 스타일 중 택1 + `draw-level` 질감 지시
3. **Color Palette**: `github-pages` 라이트 테마와 자연스럽게 어울리는 기본 팔레트
   * Background: Clean off-white / light slate (`#FFFFFF` or `#F8FAFC`)
   * Primary Accent: Crisp Cobalt Blue (`#0D6EFD` / `#1D4ED8`)
   * Supporting Accents: Emerald Green (`#16A34A`), Warm Amber (`#F59E0B`), Soft Purple (`#7C3AED`), Slate Gray (`#334155`, `#64748B`)
4. **Spatial Layout & Composition**: 상단 헤더(Title + Subtitle), 본문 구획(2~3칼럼, 좌→우 파이프라인, 상→하 계층, 중앙 방사형 등), 충분한 여백(최소 20% whitespace)
5. **Explicit Node & Label Specification**: 화면에 배치할 각 블록의 **정확한 짧은 라벨**, **아이콘 메타포**, **화살표 방향 및 짧은 동사 라벨**
6. **Typography Rules**: 굵고 선명한 산세리프 제목, 높은 명도 대비, 모든 라벨은 크고 읽기 쉽게 유지 (작은 본문 문단 금지)
7. **Negative Constraints**: No cluttered text walls, no misspelled or gibberish letters, no watermarks, no dark/muddy backgrounds, no overlapping arrows or clipped borders

---

## 2. 6가지 시각 스타일 템플릿 (`--style`)

### 1) `whiteboard` (화이트보드 스케치)
* **분위기**: 숙련된 강사가 깨끗한 화이트보드에 마커로 명쾌하게 정리한 강의 판서 스타일.
* **핵심 지시어**:
  * Clean matte white dry-erase whiteboard background with subtle marker texture
  * Hand-drawn dry-erase marker strokes in dark navy/charcoal for structure, blue (`#0D6EFD`) for primary concepts, orange/amber for highlights, green for outcomes
  * Expressive hand-drawn boxes, dashed callout circles, underlined headers, simple doodle icons, directional hand-drawn arrows
  * Neat, legible architectural/educator hand-lettering — uncluttered with generous breathing room

### 2) `infographic` (인포그래픽 — 기본값)
* **분위기**: 테크 블로그·교재에 바로 실을 수 있는 현대적 플랫 에디토리얼 인포그래픽.
* **핵심 지시어**:
  * Modern editorial flat-design technical infographic on a crisp `#F8FAFC` light canvas
  * Rounded cards with subtle soft elevation shadows, consistent 2px stroke vector-like iconography, numbered step badges
  * Structured modular grid (2-column comparison, 3-step horizontal flow, or layered stack)
  * High-contrast geometric sans-serif headings and concise keyword callouts

### 3) `presentation` (발표 슬라이드)
* **분위기**: Keynote / Google I/O 수준의 미니멀하고 임팩트 있는 단일 슬라이드 비주얼.
* **핵심 지시어**:
  * Executive keynote presentation slide (`16:9`), ultra-clean minimalist layout with dramatic visual hierarchy
  * Bold top-left title headline, one dominant central visual diagram or 3-pillar card showcase, crisp accent bar
  * Maximum 3–5 focal takeaways, generous negative space (35%+ whitespace), refined corporate-tech aesthetic

### 4) `diagram` (기술 아키텍처 다이어그램)
* **분위기**: 정밀한 시스템 아키텍처 블루프린트 / 엔지니어링 다이어그램.
* **핵심 지시어**:
  * Clean technical system architecture blueprint on subtle light dot-grid canvas (`#F8FAFC` with faint `#CBD5E1` dots)
  * Orthogonal or gently curved connector arrows with explicit short verb labels, grouped dashed subsystem boundaries
  * Minimal technical symbols (database cylinders, server nodes, shield icons, API gateways, gear modules)
  * Precision alignment, balanced symmetry, zero decorative noise

### 5) `mindmap` (컬러풀 개념 마인드맵)
* **분위기**: 중앙 핵심 개념에서 유기적인 곡선 가지로 확장되는 컬러풀한 사고 확장 맵.
* **핵심 지시어**:
  * Radial mind map with a bold central rounded hub and 4–6 smooth tapered organic curved branches radiating outward
  * Distinct harmonious branch colors (cobalt blue, emerald green, amber, purple, teal) with matching child pill nodes
  * Small illustrative icon next to each primary branch title, clean readable sans-serif labels along or inside nodes

### 6) `xmind` (데이터·계층 중심 XMind 스타일)
* **분위기**: 비즈니스·엔지니어링 문서화에 적합한 정돈된 트리/로직 차트형 마인드맵.
* **핵심 지시어**:
  * Structured XMind-style logic chart / horizontal tree diagram branching cleanly from left root node to right hierarchical levels
  * Crisp rounded-rectangle nodes with thin color-coded left accent strips, clean elbow/bezier connectors, subtle category tags
  * Strictly aligned vertical columns per depth level, scannable engineering taxonomy layout

---

## 3. 드로잉 레벨 (`--draw-level`) 조절 지침

| 레벨 | 시각 특성 및 프롬프트 키워드 |
| :--- | :--- |
| **`sketch`** | 자유로운 손그림 스케치선, 연필·마커 질감, 가벼운 해칭 음영, 브레인스토밍·초안 감성 |
| **`normal`** (기본) | 정돈된 선과 균형 잡힌 아이콘·카드, 친근하면서도 명확한 강의자료 톤 |
| **`polished`** | 출판·키노트급 매끈한 마감, 정밀한 정렬, 은은한 그라데이션·유리감/그림자, 최고급 에디토리얼 품질 |

---

## 4. 복잡도 (`--complexity`) 조절 지침

| 레벨 | 권장 요소 수 | 레이아웃 전략 |
| :--- | :---: | :--- |
| **`simple`** | 핵심 노드 3~5개 | 큰 아이콘 + 1~2단어 라벨, 도입부 히어로·썸네일 최적 |
| **`moderate`** (기본) | 핵심 노드 6~9개 | 2~3개 논리 구획, 짧은 부제와 화살표 관계 포함 |
| **`detailed`** | 구조화 블록 10~14개 | 명확한 섹션 테두리(Zone/Layer)로 그룹핑하여 시각적 과밀 방지 |

---

## 5. 특수 모드 지침

### A. `--mode multi-frame` (3~5장 연속 스토리보드)
복잡한 메커니즘이나 단계별 진화 과정을 설명할 때 사용한다:
* **프레임 구성 예시 (4프레임 기준)**:
  * Frame 1: 문제 상황 또는 초기 입력 (Why / Before)
  * Frame 2: 핵심 메커니즘 작동 (Core Mechanism Step 1)
  * Frame 3: 내부 처리·병합·검증 (Core Mechanism Step 2)
  * Frame 4: 최종 결과 및 효과 (Outcome / After)
* **일관성 앵커 규칙**: 모든 프레임 브리프 상단에 동일한 `Series Visual Anchor` 문단(동일 배경색, 동일 아이콘 스타일, 동일 색상 코드 매핑, 좌측 상단 `01 / 04` 배지)을 복사해 넣어 시각적 통일감을 유지한다.

### B. `--from mermaid` (Mermaid 코드 변환)
Mermaid 코드를 입력받으면 코드 문법을 그대로 그리지 말고 **의미 구조로 번역**한다:
* `flowchart TD` / `LR` ➔ 방향성과 분기 마름모(`{...}`)를 시각적 흐름·의사결정 아이콘으로 변환
* `sequenceDiagram` ➔ 상단 액터 아이콘 + 수직 타임라인 + 색상 구분 요청/응답 화살표로 변환
* `stateDiagram` ➔ 원형/둥근 상태 배지 + 순환 곡선 전이 화살표로 변환
* `subgraph` ➔ 점선 테두리 영역(Zone) 및 연한 배경 박스로 그룹핑

---

## 6. 텍스트 가독성 안전 수칙 (필수 준수)

1. **짧은 라벨 원칙**: 각 노드 텍스트는 가급적 **영문 1~4단어**(예: `GEMINI.md`, `Rule Guardrail`, `On-Demand Skill`, `MCP Tools`)로 압축하여 렌더링 오타 가능성을 최소화한다.
2. **긴 문장 금지**: 이미지 내부에 10단어 이상의 문장이나 3줄 이상의 설명 문단을 넣지 않는다. 상세 한글 설명은 반드시 HTML `<figcaption>`과 본문 `<p>`에 작성한다.
3. **고대비 확보**: 밝은 배경 위 진한 텍스트(`#0F172A` / `#1E293B`), 색상 배지 위 충분한 명도 대비를 명시한다.
