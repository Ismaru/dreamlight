// `id` is the highlight.js name of the language, see
// https://highlightjs.readthedocs.io/en/latest/supported-languages.html
//
// vendor/highlight.min.js only includes the common languages. For anything else, download
// its file from https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.11.1/build/languages/
// into vendor/ and add a <script> for it in index.html, after highlight.min.js.

/**
 * @typedef {Object} Language
 * @property {string} id - highlight.js name
 * @property {string} label - name in the dropdown
 */

/** @type {Language[]} */
const LANGUAGES = [
  { id: "javascript", label: "JavaScript" },
  { id: "typescript", label: "TypeScript" },
  { id: "xml", label: "HTML" },
  { id: "css", label: "CSS" },
  { id: "sql", label: "SQL" },
  { id: "python", label: "Python" },
];
