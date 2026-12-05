/**
 * FilterState — which tags the visitor has selected right now.
 *
 * Responsibility: hold the current filter condition and announce changes.
 * Rules:
 *   - only tags from the given list of known tags can be selected
 *   - a rejected request leaves the current selection untouched
 *   - listeners are notified only when the selection really changed
 */
export class FilterState {
    #knownTags;
    #selected = new Set();
    #listeners = [];

    constructor(knownTags) {
        this.#knownTags = new Set(knownTags);
    }

    toggle(tag) {
        if (!this.#knownTags.has(tag)) {
            throw new Error(`Unknown tag: "${tag}"`);
        }
        if (this.#selected.has(tag)) {
            this.#selected.delete(tag);
        } else {
            this.#selected.add(tag);
        }
        this.#notify();
    }

    clear() {
        if (this.#selected.size === 0) return;   // nothing changed → no notification
        this.#selected.clear();
        this.#notify();
    }

    isSelected(tag) {
        return this.#selected.has(tag);
    }

    /** copy of the selected tags, in selection order */
    selected() {
        return [...this.#selected];
    }

    get isEmpty() {
        return this.#selected.size === 0;
    }

    subscribe(listener) {
        this.#listeners.push(listener);
    }

    #notify() {
        for (const listener of this.#listeners) listener(this);
    }
}
