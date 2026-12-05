/**
 * TagBarView — the row of tag buttons above the project list.
 *
 * Responsibility: show the tags that can be used as filters, and remember which ones are selected.
 * When the selection changes it redraws itself and reports the new selection through onChange.
 * It does NOT know about projects; deciding which projects match is ProjectCatalog's job.
 */
export class TagBarView {
    #container;
    #tags;
    #selected = new Set();
    #onChange;

    constructor(container, tags, onChange) {
        this.#container = container;
        this.#tags = [...tags];
        this.#onChange = onChange;

        // one listener for every button (event delegation), registered once
        this.#container.addEventListener("click", event => {
            const button = event.target.closest("button");
            if (!button || !this.#container.contains(button)) return;
            if (button.dataset.action === "clear") this.#clear();
            else this.#toggle(button.dataset.tag);
        });

        this.#render();
    }

    /** copy of the selected tags, in selection order */
    selected() {
        return [...this.#selected];
    }

    #toggle(tag) {
        if (this.#selected.has(tag)) this.#selected.delete(tag);
        else this.#selected.add(tag);
        this.#changed();
    }

    #clear() {
        if (this.#selected.size === 0) return;   // nothing to clear → nothing changes
        this.#selected.clear();
        this.#changed();
    }

    #changed() {
        this.#render();
        this.#onChange(this.selected());
    }

    #render() {
        const buttons = this.#tags.map(tag => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "tag";
            button.dataset.tag = tag;
            button.textContent = tag;
            button.setAttribute("aria-pressed", String(this.#selected.has(tag)));
            return button;
        });

        const clear = document.createElement("button");
        clear.type = "button";
        clear.className = "tag-clear";
        clear.dataset.action = "clear";
        clear.textContent = "clear ×";
        clear.disabled = this.#selected.size === 0;

        this.#container.replaceChildren(...buttons, clear);
    }
}
