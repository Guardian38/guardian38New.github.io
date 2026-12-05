/**
 * TagBarView — the row of tag buttons above the project list.
 *
 * Responsibility: draw buttons and report clicks. It does NOT decide what a click means;
 * it only calls the handlers it was given (onToggle, onClear).
 */
export class TagBarView {
    #container;

    constructor(container, { onToggle, onClear }) {
        this.#container = container;

        // one listener for every button (event delegation), registered once
        this.#container.addEventListener("click", event => {
            const button = event.target.closest("button");
            if (!button || !this.#container.contains(button)) return;
            if (button.dataset.action === "clear") onClear();
            else onToggle(button.dataset.tag);
        });
    }

    render(allTags, filterState) {
        const buttons = allTags.map(tag => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "tag";
            button.dataset.tag = tag;
            button.textContent = tag;
            button.setAttribute("aria-pressed", String(filterState.isSelected(tag)));
            return button;
        });

        const clear = document.createElement("button");
        clear.type = "button";
        clear.className = "tag-clear";
        clear.dataset.action = "clear";
        clear.textContent = "clear ×";
        clear.disabled = filterState.isEmpty;

        this.#container.replaceChildren(...buttons, clear);
    }
}
