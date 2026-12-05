import { test } from "node:test";
import assert from "node:assert/strict";
import { Project } from "../js/model/Project.js";
import { ProjectCatalog } from "../js/model/ProjectCatalog.js";
import { FilterState } from "../js/model/FilterState.js";
import { projectData } from "../js/data/projects.js";

const sample = (overrides = {}) => ({
    title: "Sample",
    url: "https://example.com",
    description: "desc",
    tags: ["C#"],
    ...overrides,
});

// ---------- Project: content rules ----------

test("P1 정상: 올바른 데이터로 Project가 만들어진다", () => {
    const p = new Project(sample({ tags: [" C# ", "Modding", "C#"] }));
    assert.equal(p.title, "Sample");
    assert.deepEqual(p.tags, ["C#", "Modding"]);           // trimmed + de-duplicated
});

test("P2 예외: 제목이 비어 있으면 생성을 거부한다", () => {
    assert.throws(() => new Project(sample({ title: "   " })), /title must not be empty/);
});

test("P3 예외: URL 형식이 틀리면 생성을 거부한다", () => {
    assert.throws(() => new Project(sample({ url: "github.com/x" })), /invalid url/);
});

test("P4 예외: 태그가 하나도 없으면 생성을 거부한다", () => {
    assert.throws(() => new Project(sample({ tags: ["", "  "] })), /at least one tag/);
});

test("P5 상태 유지: 밖에서 tags 배열을 고쳐도 Project 내부는 바뀌지 않는다", () => {
    const p = new Project(sample({ tags: ["C#"] }));
    p.tags.push("Hacked");
    assert.deepEqual(p.tags, ["C#"]);
});

// ---------- ProjectCatalog: collection rules ----------

test("C1 예외: 같은 제목(대소문자 무시)의 프로젝트는 등록을 거부하고 기존 목록을 유지한다", () => {
    const catalog = new ProjectCatalog();
    catalog.add(new Project(sample({ title: "SpireChat" })));
    assert.throws(() => catalog.add(new Project(sample({ title: "spirechat" }))), /already exists/);
    assert.equal(catalog.size, 1);
});

test("C2 예외: 잘못된 항목이 섞인 데이터는 그 항목만 건너뛰고 나머지는 등록한다", () => {
    const { catalog, rejected } = ProjectCatalog.fromData([
        sample({ title: "A" }),
        sample({ title: "" }),
        sample({ title: "B", url: "not-a-url" }),
        sample({ title: "C" }),
    ]);
    assert.deepEqual(catalog.all().map(p => p.title), ["A", "C"]);
    assert.equal(rejected.length, 2);
});

test("C3 정상: filterBy는 선택한 태그를 모두 가진 프로젝트만 원래 순서대로 반환한다", () => {
    const { catalog } = ProjectCatalog.fromData(projectData);
    assert.deepEqual(
        catalog.filterBy(["C#"]).map(p => p.title),
        ["Orb damage indicator", "Better Ping", "SpireChat"],
    );
    assert.deepEqual(catalog.filterBy(["C#", "Multiplayer"]).map(p => p.title), ["SpireChat"]);
});

test("C4 경계: 조건을 동시에 만족하는 프로젝트가 없으면 빈 배열을 반환한다", () => {
    const { catalog } = ProjectCatalog.fromData(projectData);
    assert.deepEqual(catalog.filterBy(["Java", "C#"]), []);
});

test("C5 상태 유지: 필터를 여러 번 해도 원본 목록은 바뀌지 않고, 조건이 없으면 전체를 돌려준다", () => {
    const { catalog } = ProjectCatalog.fromData(projectData);
    const before = catalog.all().map(p => p.title);
    catalog.filterBy(["C#"]);
    catalog.filterBy(["Java", "C#"]);
    const returned = catalog.all();
    returned.pop();                                         // editing the copy …
    assert.deepEqual(catalog.all().map(p => p.title), before); // … does not touch the original
    assert.deepEqual(catalog.filterBy([]).map(p => p.title), before);
});

// ---------- FilterState: state rules ----------

test("F1 정상: toggle은 선택/해제를 번갈아 하고, 바뀔 때마다 알린다", () => {
    const filter = new FilterState(["C#", "Java"]);
    let calls = 0;
    filter.subscribe(() => calls++);
    filter.toggle("C#");
    assert.deepEqual(filter.selected(), ["C#"]);
    filter.toggle("C#");
    assert.deepEqual(filter.selected(), []);
    assert.equal(calls, 2);
});

test("F2 예외: 모르는 태그 요청은 거부되고, 기존 선택과 알림 상태가 그대로 유지된다", () => {
    const filter = new FilterState(["C#", "Java"]);
    filter.toggle("Java");
    let calls = 0;
    filter.subscribe(() => calls++);
    assert.throws(() => filter.toggle("Rust"), /Unknown tag/);
    assert.deepEqual(filter.selected(), ["Java"]);
    assert.equal(calls, 0);
});

test("F3 경계: 아무것도 선택되지 않은 상태에서 clear는 알림을 보내지 않는다", () => {
    const filter = new FilterState(["C#"]);
    let calls = 0;
    filter.subscribe(() => calls++);
    filter.clear();
    assert.equal(calls, 0);
    filter.toggle("C#");
    filter.clear();
    assert.equal(filter.isEmpty, true);
    assert.equal(calls, 2);
});

// ---------- extension ----------

test("E1 확장: 데이터에 새 프로젝트를 추가하면 목록과 태그 목록에 함께 반영된다", () => {
    const extended = [...projectData, sample({ title: "New Rust Tool", tags: ["Rust", "CLI"] })];
    const { catalog, rejected } = ProjectCatalog.fromData(extended);
    assert.equal(rejected.length, 0);
    assert.equal(catalog.size, projectData.length + 1);
    assert.ok(catalog.allTags().includes("Rust"));
    assert.deepEqual(catalog.filterBy(["Rust"]).map(p => p.title), ["New Rust Tool"]);
});

test("D1 데이터 점검: 실제 포트폴리오 데이터에는 잘못된 항목이 없다", () => {
    const { catalog, rejected } = ProjectCatalog.fromData(projectData);
    assert.equal(rejected.length, 0);
    assert.equal(catalog.size, 6);
});
