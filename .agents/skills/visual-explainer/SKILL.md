---
name: visual-explainer
description: >-
  텍스트, 기술 문서, 또는 Mermaid 다이어그램을 분석하여 화이트보드 스케치, 인포그래픽, 발표 슬라이드, 기술 다이어그램, 마인드맵(Mindmap/XMind) 형태의 고품질 설명 이미지(PNG)를 생성하고 필요 시 HTML 문서에 삽입하는 시각화 스킬입니다. 문서 요약 일러스트, 개념 비유 이미지, 멀티프레임 시각 설명이 필요할 때 사용합니다.
---

# 🎨 Visual Explainer — 개념 시각화 이미지 생성 워크플로우

본 스킬은 [`ericblue/visual-explainer-skill`](https://github.com/ericblue/visual-explainer-skill)의 프롬프트 엔지니어링 체계를 **Google Antigravity 내장 `image-generator`** 환경과 `github-pages` 프로젝트 표준에 맞춰 최적화한 시각화 이미지 제작 스킬입니다.

별도의 외부 API 키나 `curl`/`jq` 스크립트 없이, **콘텐츠 구조 분석 ➔ 스타일별 정밀 프롬프트 설계 ➔ `image-generator` 생성 ➔ 육안 검수 및 HTML 삽입** 파이프라인으로 동작합니다.

---

## 🎯 현행 시각화 도구와의 역할 분담 (충돌 방지)

| 시각화 수단 | 최적 용도 | 사용 기준 |
| :--- | :--- | :--- |
| **1:1 인라인 SVG** (`style-standards`) | 정확한 수식, 매트릭스, 한글 라벨이 많은 정밀 구조도 | 텍스트 정확도·코드 직접 수정이 필수인 경우 |
| **`.diagram-shell` + Mermaid** (`style-standards`) | 8~15노드 시스템 흐름도, 시퀀스·상태 전이도 | 줌/팬 탐색 및 선언적 유지보수가 필요한 경우 |
| **Visual Explainer (본 스킬, PNG)** | **문서 도입부 개념 요약, 화이트보드 스케치, 비유 일러스트, 마인드맵, 발표용 비주얼** | 직관적 시각 임팩트·스토리텔링이 필요한 경우 |

---

## ⚙️ 지원 옵션 (자연어 또는 플래그 형태로 지정)

사용자가 명시하지 않은 옵션은 문서 성격에 맞춰 자동 선택한다:

* **`--style`** (시각 스타일, 기본값: `infographic`):
  * `whiteboard` — 강의용 손그림 화이트보드 스케치
  * `infographic` — 플랫 아이콘과 정돈된 그리드 기반 인포그래픽
  * `presentation` — 키노트 스타일 발표 슬라이드 비주얼
  * `diagram` — 깔끔한 기술 아키텍처·블루프린트 도식
  * `mindmap` — 유기적 브랜치와 색상을 활용한 개념 마인드맵
  * `xmind` — 계층·데이터 중심의 구조화된 XMind 스타일 마인드맵
* **`--draw-level`** (표현 마감 수준, 기본값: `normal`): `sketch` | `normal` | `polished`
* **`--complexity`** (개념 밀도, 기본값: `moderate`): `simple` (3~5개 핵심) | `moderate` (6~9개 요소) | `detailed` (10~14개 구조화 블록)
* **`--mode`** (생성 모드, 기본값: `single`): `single` (단일 요약 이미지) | `multi-frame` (개념을 단계적으로 전개하는 3~5장 연속 프레임)
* **`--from mermaid`**: Mermaid 코드(`flowchart`, `sequenceDiagram` 등)를 구조적 입력으로 해석하여 이미지화

---

## 📋 표준 5단계 실행 파이프라인

### 1단계: 콘텐츠 구조 분석 (Content Analysis)
이미지 프롬프트를 바로 쓰지 말고, 먼저 입력 텍스트·문서·Mermaid 코드에서 다음 5가지를 추출한다:
1. **핵심 주제(Central Theme)**: 한 문장으로 요약되는 핵심 메시지
2. **주요 개체(Entities)**: 화면에 등장할 핵심 개념·컴포넌트 목록 (`complexity` 수준에 맞춰 개수 제한)
3. **관계 및 흐름(Relationships)**: 순서, 계층, 대비, 순환 등 시각적 연결 방향
4. **시각 메타포(Visual Metaphor)**: 독자가 직관적으로 이해할 수 있는 아이콘·비유(예: 지도, 파이프라인, 방패, 기어, 계층 피라미드)
5. **텍스트 최소화 계획**: 이미지 안에 들어갈 텍스트는 **짧은 핵심 키워드(2~4단어 이내)**로 압축

### 2단계: 스타일 템플릿 참조 및 정밀 프롬프트 설계
* 반드시 **[references/style-templates.md](./references/style-templates.md)**를 읽어 선택한 `--style`, `--draw-level`, `--complexity`, `--mode` 규격을 적용한다.
* 단순 한 줄 프롬프트 대신 **공간 배치(Layout), 색상 팔레트, 타이포그래피 계층, 아이콘 스타일, 연결 화살표, 여백(Whitespace), 금지 사항(No clutter/No garbled text)**을 명시한 상세 브리프(400~800단어 상당의 구조화된 영문 프롬프트 권장)를 작성한다.
* **한글 문서 작성 시 텍스트 안전 원칙**:
  * 이미지 생성 모델은 긴 한글 문장에서 글자가 뭉개질 수 있으므로, 이미지 내부 라벨은 **명확한 영문 기술 키워드·약어·기호** 또는 **극히 짧은 2~4자 굵은 라벨** 위주로 구성하고, 상세 한글 설명은 HTML 캡션과 본문으로 보완한다.

### 3단계: 이미지 생성 및 프로젝트 경로 저장
* Antigravity 내장 **`image-generator`** 서브에이전트를 호출하여 이미지를 생성한다 (`16:9` 가로형 비율을 기본으로 하며, 세로 흐름 인포그래픽은 필요 시 `4:5` 또는 `3:4` 선택).
* `multi-frame` 모드에서는 동일한 색상 팔레트·선 굵기·타이포그래피·시각 앵커를 모든 프레임 브리프에 일관되게 고정하여 3~5장을 생성한다.
* 생성된 이미지 파일은 **문서와 동일한 폴더의 `images/` 하위**에 영문 소문자 스네이크 케이스로 저장한다:
  * 예: `docs/ai/agent/images/antigravity_overview_infographic.png`
  * 멀티프레임 예: `docs/ai/agent/images/antigravity_flow_01.png` ~ `03.png`

### 4단계: 육안 품질 검수 (Mandatory Visual Verification)
* 저장된 이미지를 반드시 **`read_file`로 직접 열어 육안 점검**한다:
  * 라벨 오타·글자 뭉개짐 여부
  * 요소 겹침·가장자리 잘림 여부
  * 요청한 스타일(`whiteboard`, `infographic` 등) 및 프로젝트 라이트 테마(`#f8fafc`, `#0d6efd` 계열)와의 조화 여부
* 심각한 텍스트 깨짐이나 구성 오류가 발견되면 텍스트 양을 더 줄이고 레이아웃을 단순화하여 **1회 재생성**한다.

### 5단계: HTML 문서 삽입 (선택)
HTML 문서(`docs/<카테고리>/...`)에 삽입할 때는 `standards.css` 및 티스토리 Iframe 자동 높이 동기화(`standards.js`)와 100% 호환되는 아래 표준 블록을 사용한다:

```html
<div class="card-parent">
    <div class="d-flex align-items-center justify-content-between mb-2">
        <span class="meta-label">시각화 요약</span>
        <span class="badge bg-primary">Visual Explainer</span>
    </div>
    <h5 class="mb-3"><i class="fa-solid fa-image text-primary me-2"></i>[시각화 제목]</h5>
    <figure class="mb-0 text-center">
        <img src="images/[파일명].png" alt="[명확한 대체 텍스트]" class="img-fluid rounded-3 border">
        <figcaption class="meta-label mt-3">[이미지 핵심 내용을 보완하는 1~2줄 한글 설명]</figcaption>
    </figure>
</div>
```
