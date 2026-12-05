import { Project } from "./Project.js";

/**
 * ProjectCatalog — turns raw project data into a collection of valid Project objects.
 *
 * Responsibility: be the entrance for content (raw data → Project objects),
 * keep the original list, and answer queries about it.
 * Rules:
 *   - invalid entries are rejected one by one, the valid ones are still registered
 *   - two projects cannot share the same title (case-insensitive)
 *   - queries never change the original list; they return new arrays
 *   - query results keep the original registration order
 */
export class ProjectCatalog {
    #projects = [];

    /**
     * Build a catalog from plain data. Invalid entries are skipped, not fatal,
     * so one typo in the data does not break the whole page.
     * @returns {{ catalog: ProjectCatalog, rejected: { entry: object, reason: string }[] }}
     */
    static fromData(entries) {
        const catalog = new ProjectCatalog();
        const rejected = [];
        for (const entry of entries) {
            try {
                catalog.add(new Project(entry));
            } catch (error) {
                rejected.push({ entry, reason: error.message });
            }
        }
        return { catalog, rejected };
    }

    add(project) {
        if (!(project instanceof Project)) {
            throw new TypeError("Only Project objects can be added.");
        }
        const key = project.title.toLowerCase();
        if (this.#projects.some(p => p.title.toLowerCase() === key)) {
            throw new Error(`A project titled "${project.title}" already exists.`);
        }
        this.#projects.push(project);
    }

    get size() {
        return this.#projects.length;
    }

    all() {
        return [...this.#projects];
    }

    /** every tag used by at least one project, sorted alphabetically */
    allTags() {
        const tags = new Set(this.#projects.flatMap(p => p.tags));
        return [...tags].sort((a, b) => a.localeCompare(b));
    }

    /** projects that have ALL of the given tags; an empty list means "no condition" */
    filterBy(tags) {
        return this.#projects.filter(p => p.hasAllTags(tags));
    }
}
