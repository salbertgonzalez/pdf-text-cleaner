// Run: node tests/pdfclean.test.js
const assert = require("assert");
const P = require("../pdf-text-cleaner/assets/pdfclean.js");
let n = 0;
function t(name, fn) { fn(); n++; console.log("ok -", name); }

t("joins wrapped lines into one paragraph", () => {
  assert.strictEqual(P.clean("The quick brown\nfox jumps over\nthe lazy dog.").text, "The quick brown fox jumps over the lazy dog.");
});
t("keeps blank-line paragraph breaks", () => {
  assert.strictEqual(P.clean("First para\nline two.\n\nSecond para\nline two.").text, "First para line two.\n\nSecond para line two.");
});
t("handles single-character lines (old bug)", () => {
  assert.strictEqual(P.clean("a\nb\nc").text, "a b c");
});
t("joins hyphenated words with accents", () => {
  assert.strictEqual(P.clean("informaci-\nón y comuni-\ncación").text, "información y comunicación");
});
t("does not join when next line starts uppercase (real hyphen or name)", () => {
  assert.strictEqual(P.clean("Jean-\nPaul Sartre").text, "Jean-Paul Sartre");
});
t("Windows CRLF line endings leave no \\r", () => {
  const r = P.clean("line a\r\nline b\r\n\r\nnew para").text;
  assert.strictEqual(r, "line a line b\n\nnew para");
  assert.ok(!r.includes("\r"));
});
t("keeps bullet and numbered lists on separate lines", () => {
  assert.strictEqual(P.clean("Steps:\n1. Open the file\n2. Copy the text\n- note one\n• note two").text,
    "Steps:\n1. Open the file\n2. Copy the text\n- note one\n• note two");
});
t("list items that wrap are joined to their item", () => {
  assert.strictEqual(P.clean("1. Open the file and\ncopy everything\n2. Paste").text, "1. Open the file and copy everything\n2. Paste");
});
t("removes soft hyphens and zero-width spaces", () => {
  const r = P.clean("infor\u00ADmation\u200B here");
  assert.strictEqual(r.text, "information here");
  assert.strictEqual(r.stats.removedInvisible, 2);
});
t("collapses repeated spaces and trims lines", () => {
  assert.strictEqual(P.clean("  too    many   \n  spaces  ").text, "too many spaces");
});
t("keepParagraphs false merges everything", () => {
  assert.strictEqual(P.clean("a\n\nb", { keepParagraphs: false }).text, "a b");
});
t("empty input is safe", () => { assert.strictEqual(P.clean("").text, ""); assert.strictEqual(P.clean(null).text, ""); });
console.log(`\n${n} tests passed`);
