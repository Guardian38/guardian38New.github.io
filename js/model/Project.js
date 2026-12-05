/**
 * Project — one portfolio entry.
 *
 * Responsibility: keep its own information valid and answer questions about itself.
 * Rules:
 *   - title must not be empty
 *   - url must be an http(s) address
 *   - at least one tag; tags are trimmed and de-duplicated
 *   - once created, the object cannot be changed (immutable)
 */
export class Project {
    #title;
    #url;
    #description;
    #tags;

    constructor({ title, url, description = "", tags = [] }) {
        const cleanTitle = String(title ?? "").trim();
        if (cleanTitle === "") {
            throw new Error("Project title must not be empty.");
        }

        const cleanUrl = String(url ?? "").trim();
        if (!/^https?:\/\/\S+$/.test(cleanUrl)) {
            throw new Error(`Project "${cleanTitle}" has an invalid url: "${url}"`);
        }

        const cleanTags = [...new Set(
            (Array.isArray(tags) ? tags : [])
                .map(tag => String(tag).trim())
                .filter(tag => tag !== "")
        )];
        if (cleanTags.length === 0) {
            throw new Error(`Project "${cleanTitle}" needs at least one tag.`);
        }

        this.#title = cleanTitle;
        this.#url = cleanUrl;
        this.#description = String(description).trim();
        this.#tags = cleanTags;
        Object.freeze(this);
    }

    get title()       { return this.#title; }
    get url()         { return this.#url; }
    get description() { return this.#description; }
    get tags()        { return [...this.#tags]; }   // copy: callers cannot edit the original

    hasTag(tag) {
        return this.#tags.includes(tag);
    }

    /** true when this project has every tag in the given list (empty list → true) */
    hasAllTags(tags) {
        return tags.every(tag => this.hasTag(tag));
    }
}
