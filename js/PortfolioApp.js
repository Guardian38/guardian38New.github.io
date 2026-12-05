import { ProjectCatalog } from "./model/ProjectCatalog.js";
import { TagBarView } from "./view/TagBarView.js";
import { ProjectListView } from "./view/ProjectListView.js";

/**
 * PortfolioApp — connects the catalog and the two views.
 *
 *   page load : constructor → #showProjects([])            → ProjectListView.render()
 *   tag click : TagBarView  → onChange(selected tags)
 *             → #showProjects(tags) → ProjectCatalog.filterBy(tags) → ProjectListView.render()
 */
export class PortfolioApp {
    #catalog;
    #list;

    constructor(projectData, { tagBarElement, listElement, statusElement }) {
        const { catalog, rejected } = ProjectCatalog.fromData(projectData);
        for (const { entry, reason } of rejected) {
            console.warn("[portfolio] skipped invalid project:", reason, entry);
        }
        this.#catalog = catalog;

        this.#list = new ProjectListView(listElement, statusElement);
        new TagBarView(tagBarElement, catalog.allTags(), tags => this.#showProjects(tags));

        this.#showProjects([]);   // first screen: no condition → every project
    }

    #showProjects(selectedTags) {
        const visible = this.#catalog.filterBy(selectedTags);
        this.#list.render(visible, this.#catalog.size, selectedTags);
    }
}
