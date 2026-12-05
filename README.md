# Guardian38 Portfolio — 객체지향 개선 (과제 2)

1차 과제 포트폴리오([guardian38.github.io](https://github.com/Guardian38/guardian38.github.io))의 **프로젝트 목록**을 JavaScript 객체로 관리하고, **태그 필터** 기능을 추가했다.

## 실행 방법

ES 모듈(`import`)을 사용하므로 `index.html`을 더블클릭하면 브라우저 보안 정책 때문에 스크립트가 실행되지 않는다. 로컬 서버로 연다.

```bash
python -m http.server 8000
# 페이지:      http://localhost:8000/
# 화면 검사:   http://localhost:8000/tests/ui-check.html
```

모델 단위 테스트(Node 18 이상): `node --test tests/`

GitHub Pages에 올리면 별도 설정 없이 그대로 동작한다.

## 1. 무엇을, 왜 개선했나

| | 이전 (커밋 `91ae47e`) | 변경 후 |
|---|---|---|
| 프로젝트 목록 | `index.html`에 `<li>` 2개를 직접 작성 | `js/data/projects.js`의 데이터 6개를 객체로 만들어 JS가 카드를 생성 |
| 새 프로젝트 추가 | HTML 구조를 복사해서 붙여넣음. 실수해도 검사 없음 | 데이터에 객체 하나 추가. 필수 정보가 빠지면 그 항목만 거부되고 콘솔에 경고 |
| 탐색 | 없음 | 태그 버튼으로 필터링(AND 조건), 결과 개수 표시, 결과 없음 안내, clear로 복원 |

프로젝트가 늘어나면 HTML을 직접 고치는 방식은 실수하기 쉽고, 원하는 프로젝트를 찾기도 어렵다. 그래서 콘텐츠(데이터)와 표시(HTML)를 분리하고, 기술 스택별로 찾을 수 있게 했다. 보유 기술, 학습 중 섹션은 그대로 두었다.

전후 비교:
- 화면: [개선 후](https://guardian38.github.io/)와 [개선 전](https://guardian38.github.io/old/). 개선 후 페이지 맨 아래에도 이전 버전 링크가 있다.
- 코드: 첫 커밋(`91ae47e`)이 개선 전 원본이고, 그 다음 커밋이 개선 내용이다. `git diff 91ae47e HEAD`로 비교할 수 있다.

## 2. 객체의 역할과 협력

| 객체 | 맡은 책임 | 지키는 규칙 |
|---|---|---|
| `Project` | 프로젝트 하나의 정보(제목, URL, 설명, 태그)와 `hasTag()` 판단 | 제목이 비면 거부. URL은 `http(s)://`로 시작해야 함. 태그는 1개 이상이며 중복 제거. 생성 후 변경 불가 |
| `ProjectCatalog` | 원본 목록 보관, 추가, 조건 검색(`filterBy`) | 같은 제목은 중복 등록 거부. 검색은 원본을 바꾸지 않고 새 배열을 원래 순서대로 반환 |
| `FilterState` | 현재 선택된 태그(화면 상태)와 변경 알림 | 존재하지 않는 태그는 거부하고 기존 선택 유지. 실제로 바뀐 경우에만 알림 |
| `TagBarView` | 태그 버튼을 그리고 클릭을 전달 | 판단하지 않음. 받은 콜백만 호출 |
| `ProjectListView` | 카드, 개수, 결과 없음 안내를 그림 | 목록을 걸러내거나 수정하지 않음 |
| `PortfolioApp` | 위 객체들을 생성하고 연결 | — |

**태그를 클릭했을 때의 흐름**

```mermaid
sequenceDiagram
    actor User
    User->>TagBarView: [C#] 클릭
    TagBarView->>FilterState: toggle("C#")
    FilterState->>FilterState: 알려진 태그인지 검사 후 선택 상태 변경
    FilterState-->>PortfolioApp: 변경 알림 (subscribe)
    PortfolioApp->>ProjectCatalog: filterBy(["C#"])
    ProjectCatalog->>Project: hasAllTags(["C#"]) (각 프로젝트에)
    ProjectCatalog-->>PortfolioApp: 새 배열 (원본 유지)
    PortfolioApp->>ProjectListView: render(결과, 전체 수, 선택 태그)
    PortfolioApp->>TagBarView: render(전체 태그, FilterState)
```

## 3. 적용한 객체지향 개념과 설계 결정

**결정 1. 판단하는 객체(모델)와 그리는 객체(뷰)를 나눴다.**
`Project`, `ProjectCatalog`, `FilterState`는 `document`를 전혀 사용하지 않는다. 그래서 필터 규칙을 브라우저 없이 Node로 테스트할 수 있다(아래 확인 사례 P, C, F, E). 화면을 카드에서 표 형태로 바꿔도 뷰만 교체하면 되고 규칙 코드는 그대로다.
- 비용: 파일과 객체 수가 늘어나고, 데이터 흐름을 따라가려면 여러 파일을 봐야 한다.

**결정 2. 캡슐화로 규칙이 깨질 길을 막았다.**
필드를 `#private`으로 두고, `tags`, `all()`, `selected()`는 복사본을 반환한다. 바깥 코드가 원본 배열에 `push`해도 내부 상태는 바뀌지 않는다(P5, C5). 생성자에서 검증하므로 "잘못된 `Project` 객체"는 아예 존재할 수 없다.
- 비용: 호출할 때마다 배열을 복사한다. 항목이 수십 개 수준이라 무시할 만하다.

**상속을 쓰지 않은 이유.** 프로젝트, 필터 상태, 뷰 사이에 "A는 B의 일종" 관계가 없고, 공통으로 물려받을 동작도 없다. 대신 `PortfolioApp`이 객체들을 **조합(composition)**해서 협력시키고, 뷰는 콜백(`onToggle`, `onClear`)만 받아 `FilterState`의 존재를 모른다. 의존을 줄이기 위한 선택이다.

**AND 조건을 선택한 이유.** 태그를 더 누를수록 결과가 좁혀지는 편이 직관적이다("C#이면서 Multiplayer"). 대신 결과가 0개가 될 수 있으므로 안내 문구를 표시한다.

## 4. 확인 사례

**자동 테스트 — `node --test tests/` (15개 모두 통과)**

| ID | 종류 | 입력/요청 | 예상 결과 | 실제 |
|---|---|---|---|---|
| P2 | 예외 | 제목 `"   "`으로 `Project` 생성 | 생성 거부(에러) | 통과 |
| P3 | 예외 | URL `"github.com/x"` | 생성 거부 | 통과 |
| P5 | 상태 유지 | `p.tags.push("Hacked")` | 내부 태그는 `["C#"]` 그대로 | 통과 |
| C1 | 예외 | `"SpireChat"` 다음 `"spirechat"` 추가 | 거부, 목록 크기 1 유지 | 통과 |
| C2 | 예외 | 정상 2개와 잘못된 2개가 섞인 데이터 | 정상 2개만 등록, 거부 2개 보고 | 통과 |
| C3 | 정상 | `filterBy(["C#","Multiplayer"])` | `["SpireChat"]` | 통과 |
| C4 | 경계 | `filterBy(["Java","C#"])` | 빈 배열 | 통과 |
| C5 | 상태 유지 | 여러 번 필터한 뒤 `all()` 복사본 수정 | 원본 6개와 순서 유지, `filterBy([])`는 전체 | 통과 |
| F2 | 예외 | `"Java"` 선택 후 `toggle("Rust")` | 거부, 선택은 `["Java"]` 유지, 알림 0회 | 통과 |
| E1 | 확장 | 데이터에 Rust 프로젝트 추가 | 태그 목록에 `Rust` 등장, 필터로 조회 가능 | 통과 |

(전체 목록: `tests/model.test.js`)

**브라우저 시나리오 — `tests/ui-check.html`**

실제 `PortfolioApp`과 실제 데이터로 버튼을 클릭해 화면을 검사한다. 페이지를 열면 PASS/FAIL이 표시된다.
게시된 사이트(https://guardian38.github.io/tests/ui-check.html)에서 실행한 결과는 `RESULT: ALL PASSED`였다.

| ID | 조작 | 예상 결과 | 실제 |
|---|---|---|---|
| U1–U2 | 처음 로드 | 6개 표시, `6 / 6 projects`, clear 비활성 | PASS: 6개, `6 / 6 projects`, clear 비활성 |
| U3–U4 | [C#] 클릭 | Orb, Better Ping, SpireChat 3개만 표시, 버튼 강조 | PASS: 3개 표시, 눌린 버튼 `["C#"]`, clear 활성 |
| U5 | [Multiplayer] 추가 | SpireChat만 표시 | PASS: `["SpireChat"]` |
| U6 | [Multiplayer] 다시 클릭 | C# 3개로 복귀(다른 선택은 유지) | PASS: C# 3개로 복귀 |
| U7 | [Java] 추가 | `No project has all of: C#, Java`, `0 / 6` | PASS: 안내 문구와 `0 / 6 projects` 표시 |
| U8 | clear | 처음 6개가 순서까지 그대로 복원, 선택 해제 | PASS: 원래 순서 6개, 선택 없음, clear 비활성 |

**개선 전후 유지된 동작:** 기존 두 프로젝트의 제목, 링크, 설명과 카드 디자인, 보유 기술·학습 중 섹션은 그대로 유지된다.

## 5. 이점, 비용, 한계

- **이점:** 프로젝트를 추가할 때 데이터 한 곳만 고치면 되고, 잘못된 데이터는 페이지를 깨뜨리지 않고 걸러진다. 규칙을 자동 테스트로 확인할 수 있다.
- **비용:** HTML과 CSS뿐이던 페이지에 JS 파일 8개가 추가되었다. 로컬에서 열려면 서버가 필요하다.
- **한계:**
  - JavaScript가 꺼져 있으면 프로젝트 목록이 보이지 않는다(`<noscript>` 안내만 표시).
  - 필터 상태가 URL에 저장되지 않아 새로고침하면 초기화된다.
  - 태그 이름은 대소문자까지 정확히 일치해야 같은 태그로 인식된다.
- **다른 방법과 비교:** Python으로 HTML을 미리 생성하는 방식이었다면 JS 없이도 목록이 보이지만, 필터처럼 방문자와 상호작용하는 기능에는 결국 JS가 필요하다. 그래서 브라우저에서 객체를 운용하는 방식을 택했다.

## 파일 구조

```
index.html, stylesheet.css
js/main.js                  진입점
js/PortfolioApp.js          객체 연결
js/model/                   Project, ProjectCatalog, FilterState  (DOM 없음)
js/view/                    TagBarView, ProjectListView           (DOM 담당)
js/data/projects.js         콘텐츠
tests/model.test.js         Node 단위 테스트
tests/ui-check.html         브라우저 시나리오 검사
```

## 참고

외부 코드나 템플릿은 사용하지 않았다. 디자인과 구현은 Claude(Anthropic)의 도움을 받아 작성했고, 설계와 동작은 위 사례로 확인했다.
