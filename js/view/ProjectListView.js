/**
 * ProjectListView — the project cards and the "n / total" counter.
 *
 * Responsibility: turn a list of Project objects into HTML. It never filters or edits them.
 */
export class ProjectListView {
    #list;
    #status;

    constructor(listElement, statusElement) {
        this.#list = listElement;
        this.#status = statusElement;
    }

    render(projects, totalCount, selectedTags) {
        this.#status.textContent = `${projects.length} / ${totalCount} projects`;

        if (projects.length === 0) {
            const empty = document.createElement("li");
            empty.className = "empty";
            empty.textContent = `No project has all of: ${selectedTags.join(", ")}`;
            this.#list.replaceChildren(empty);
            return;
        }

        this.#list.replaceChildren(...projects.map(p => this.#card(p, selectedTags)));
    }

    #card(project, selectedTags) {
        const item = document.createElement("li");

        const link = document.createElement("a");
        link.href = project.url;
        link.textContent = project.title;

        const description = document.createElement("p");
        description.textContent = project.description;

        const tags = document.createElement("ul");
        tags.className = "card-tags";
        for (const tag of project.tags) {
            const chip = document.createElement("li");
            chip.textContent = tag;
            if (selectedTags.includes(tag)) chip.classList.add("match");
            tags.append(chip);
        }

        item.append(link, description, tags);
        return item;
    }
}
