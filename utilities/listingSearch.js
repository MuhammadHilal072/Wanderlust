// Helpers for the listings index search + category filter.
// Kept separate from the controller so the query building can be tested
// without a database.

const CATEGORIES = [
    "Trending",
    "Rooms",
    "Iconic Cities",
    "Mountain",
    "Castles",
    "Amazing Pools",
    "Camping",
    "Farms",
    "Arctic",
    "Domes",
    "Boats",
];

const MAX_SEARCH_LENGTH = 100;

// Only accept plain strings from the query string. Objects/arrays such as
// ?q[$regex]=... are ignored, so they can never reach MongoDB as operators.
function normalizeSearchQuery(value) {
    if (typeof value !== "string") return "";
    return value.trim().slice(0, MAX_SEARCH_LENGTH);
}

// Returns a known category name, or "" for anything else. The legacy
// misspelling "Castels" is shown to users as "Castles".
function normalizeCategory(value) {
    if (typeof value !== "string") return "";
    const category = value.trim();
    if (category === "Castels") return "Castles";
    return CATEGORIES.includes(category) ? category : "";
}

// Escape every regex special character so user input is matched literally.
// This prevents regex injection and ReDoS-style patterns like (a+)+$.
function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildListingFilter(query = {}) {
    const searchQuery = normalizeSearchQuery(query.q);
    const category = normalizeCategory(query.category);
    const conditions = [];

    if (category) {
        // Older listings may still use the misspelled "Castels" category.
        const categories = category === "Castles" ? ["Castles", "Castels"] : [category];
        conditions.push({ category: { $in: categories } });
    }

    if (searchQuery) {
        const pattern = new RegExp(escapeRegex(searchQuery), "i");
        const searchConditions = [
            { title: pattern },
            { location: pattern },
            { country: pattern },
            { category: pattern },
            { description: pattern },
        ];
        // Searching "castle(s)" should also find legacy "Castels" listings,
        // which the literal regex above would miss.
        const lowerQuery = searchQuery.toLowerCase();
        if (
            lowerQuery.length >= 4 &&
            ("castles".includes(lowerQuery) || "castels".includes(lowerQuery))
        ) {
            searchConditions.push({ category: { $in: ["Castles", "Castels"] } });
        }
        conditions.push({ $or: searchConditions });
    }

    const filter =
        conditions.length === 0
            ? {}
            : conditions.length === 1
              ? conditions[0]
              : { $and: conditions };

    return { filter, searchQuery, category };
}

module.exports = {
    CATEGORIES,
    MAX_SEARCH_LENGTH,
    normalizeSearchQuery,
    normalizeCategory,
    escapeRegex,
    buildListingFilter,
};
