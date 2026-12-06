/*
 * Site addresses that keep working when the site lives in a sub-folder
 * (for example GitHub Pages: https://name.github.io/repo/).
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export const url = (path) => `${BASE}${path}`;
