// The textarea is invisible and sits on top of the <pre>, which shows the highlighted code.
const codeInput = document.getElementById("code-input");
const codeOutput = document.getElementById("code-output");
const languageSelect = document.getElementById("language");
const sizeInput = document.getElementById("size");
const modeButton = document.getElementById("mode");
const copyButton = document.getElementById("copy");

let copyMode = "dark";

/** @returns {number} The font size from the size box. */
function getFontSize() {
  return Number(sizeInput.value) || 14;
}

/** Re-highlights the code in the editor. */
function highlight() {
  const result = hljs.highlight(codeInput.value, {
    language: languageSelect.value,
    ignoreIllegals: true,
  });
  // without the extra newline, an empty last line wouldn't show up
  codeOutput.innerHTML = result.value + "\n";
  syncScroll();
}

/** Keeps the highlighted code scrolled to the same spot as the textarea. */
function syncScroll() {
  codeOutput.parentElement.scrollTop = codeInput.scrollTop;
  codeOutput.parentElement.scrollLeft = codeInput.scrollLeft;
}

/** Switches between dark and light colours for copying. */
function toggleMode() {
  copyMode = copyMode === "dark" ? "light" : "dark";
  // ︎ stops the sun from turning into an emoji on some systems
  modeButton.textContent = copyMode === "dark" ? "☾︎" : "☀︎";
}

/**
 * @param {string} text
 * @returns {string} The text with `&`, `<` and `>` escaped, so it can go inside HTML.
 */
function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Turns a part of the code into HTML with the colours and font written on every span,
 * so they survive pasting into Word, Google Docs, Slides etc.
 *
 * The colours are taken from a hidden copy of the highlighted code, so they always
 * match theme.css (including the light palette).
 *
 * @param {number} start - index of the first character
 * @param {number} end - index after the last character
 * @returns {string}
 */
function toColouredHtml(start, end) {
  const hidden = document.createElement("div");
  hidden.classList.toggle("light", copyMode === "light");
  hidden.style.cssText = "position: fixed; left: -99999px; color: var(--code-fg)";
  hidden.append(codeOutput.cloneNode(true));
  document.body.append(hidden);

  // pt instead of px, because Word and Docs show font sizes in pt
  const font = `font-family:'JetBrains Mono',monospace;font-size:${getFontSize()}pt;`;
  let html = "";
  let position = 0;

  const walker = document.createTreeWalker(hidden, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode()) && position < end) {
    const text = node.nodeValue;
    const from = Math.max(start, position);
    const to = Math.min(end, position + text.length);

    if (from < to) {
      const style = getComputedStyle(node.parentElement);
      let css = font + `color:${style.color};`;
      if (style.fontStyle === "italic") css += "font-style:italic;";
      if (Number(style.fontWeight) >= 600) css += "font-weight:bold;";

      html += `<span style="${css}">${escapeHtml(text.slice(from - position, to - position))}</span>`;
    }
    position += text.length;
  }

  hidden.remove();
  return `<pre style="margin:0;white-space:pre;tab-size:4;${font}">${html}</pre>`;
}

/**
 * Puts the selected code on the clipboard as plain text and as coloured HTML.
 * The app you paste into picks whichever it supports.
 * @param {ClipboardEvent} event
 */
function fillClipboard(event) {
  const start = codeInput.selectionStart;
  const end = codeInput.selectionEnd;
  if (start === end) return;

  event.preventDefault();
  event.clipboardData.setData("text/plain", codeInput.value.slice(start, end));
  event.clipboardData.setData("text/html", toColouredHtml(start, end));
}

/** Copies all the code. */
async function copyAll() {
  if (!codeInput.value) return;

  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/plain": new Blob([codeInput.value], { type: "text/plain" }),
        "text/html": new Blob([toColouredHtml(0, codeInput.value.length)], { type: "text/html" }),
      }),
    ]);
  } catch {
    // older browsers: select everything and copy, which goes through fillClipboard
    const start = codeInput.selectionStart;
    const end = codeInput.selectionEnd;
    codeInput.select();
    document.execCommand("copy");
    codeInput.setSelectionRange(start, end);
  }

  copyButton.textContent = "copied";
  setTimeout(() => (copyButton.textContent = "copy"), 1200);
}

/**
 * Makes Tab insert a tab instead of moving focus to the next button.
 * @param {KeyboardEvent} event
 */
function handleTab(event) {
  if (event.key !== "Tab" || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;

  event.preventDefault();
  // execCommand instead of changing .value, so Ctrl+Z still works
  document.execCommand("insertText", false, "\t");
}

for (const language of LANGUAGES) {
  languageSelect.add(new Option(language.label, language.id));
}

codeInput.addEventListener("input", highlight);
codeInput.addEventListener("scroll", syncScroll);
codeInput.addEventListener("keydown", handleTab);
codeInput.addEventListener("copy", fillClipboard);
codeInput.addEventListener("cut", (event) => {
  fillClipboard(event);
  // fillClipboard stops the normal cut, so the selected text has to be removed here
  if (event.defaultPrevented) document.execCommand("delete");
});
languageSelect.addEventListener("change", highlight);
sizeInput.addEventListener("input", () => {
  document.documentElement.style.setProperty("--size", getFontSize() + "px");
});
modeButton.addEventListener("click", toggleMode);
copyButton.addEventListener("click", copyAll);

highlight();
codeInput.focus();
