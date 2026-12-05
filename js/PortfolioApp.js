import { ProjectCatalog } from "./model/ProjectCatalog.js";
import { FilterState } from "./model/FilterState.js";
import { TagBarView } from "./view/TagBarView.js";
import { ProjectListView } from "./view/ProjectListView.js";

/**
 * PortfolioApp — connects the model objects and the view objects.
 *
 *   click → TagBarView → FilterState.toggle() → (notify) → PortfolioApp.#refresh()
 *         → ProjectCatalog.filterBy() → ProjectListView.render() + TagBarView.render()
 */
export class PortfolioApp {
    #catalog;
    #filter;
    #tagBar;
    #list;

    constructor(projectData, { tagBarElement, listElement, statusElement }) {
        const { catalog, rejected } = ProjectCatalog.fromData(projectData);
        for (const { entry, reason } of rejected) {
            console.warn("[portfolio] skipped invalid project:", reason, entry);
        }

        this.#catalog = catalog;
        this.#filter = new FilterState(catalog.allTags());
        this.#list = new ProjectListView(listElement, statusElement);
        this.#tagBar = new TagBarView(tagBarElement, {
            onToggle: tag => this.#filter.toggle(tag),
            onClear: () => this.#filter.clear(),
        });

        this.#filter.subscribe(() => this.#refresh());
        this.#refresh();
    }

    #refresh() {
        const selected = this.#filter.selected();
        const visible = this.#catalog.filterBy(selected);
        this.#list.render(visible, this.#catalog.size, selected);
        this.#tagBar.render(this.#catalog.allTags(), this.#filter);
    }
}
