// Sorting for the music page.
// Each album's details come from its alt text: "Artist, Album, Year".
// "Default" puts the albums back in the order they appear in music.html,
// remembered when the page loads, so file names don't matter.

// ── Fade-in images on load ──────────────────────────────────────────
document.querySelectorAll(".music-grid img").forEach((img) => {
    if (img.complete) {
        img.classList.add("loaded");
    } else {
        img.addEventListener("load", () => img.classList.add("loaded"));
        img.addEventListener("error", () => img.classList.add("loaded"));
    }
});

// ── Music sorting ───────────────────────────────────────────────────
// The albums themselves are moved, never copied, so images that have
// loaded (or are still loading) keep working whichever order is chosen.
(() => {
    const grid = document.querySelector(".music-grid");
    const buttons = document.querySelectorAll(".sort-controls .sort-btn");
    if (!grid || !buttons.length) return;

    const albums = Array.from(grid.children).map((el, index) => {
        const alt = el.querySelector("img")?.getAttribute("alt") || "";
        const parts = alt.split(",").map((s) => s.trim());
        const year = parseInt(parts[parts.length - 1], 10);
        return {
            el,
            index,
            artist: parts[0] || "",
            year: Number.isFinite(year) ? year : null,
        };
    });

    const byArtist = (a, b) =>
        a.artist.localeCompare(b.artist, "en", { sensitivity: "base" }) ||
        (a.year ?? 0) - (b.year ?? 0) ||
        a.index - b.index;

    // albums with no year go to the end either way
    const byYear = (dir) => (a, b) => {
        if (a.year === null || b.year === null) return (a.year === null) - (b.year === null) || a.index - b.index;
        return dir * (a.year - b.year) || a.index - b.index;
    };

    const SORTS = {
        default: (a, b) => a.index - b.index,
        artist: byArtist,
        "year-new": byYear(-1),
        "year-old": byYear(1),
    };

    buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const compare = SORTS[btn.dataset.sort] || SORTS.default;
            buttons.forEach((b) => b.classList.toggle("active", b === btn));
            const frag = document.createDocumentFragment();
            albums.slice().sort(compare).forEach((a) => frag.appendChild(a.el));
            grid.appendChild(frag);
        });
    });
})();
