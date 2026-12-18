/* pdfclean.js — fix text copied from PDFs. Browser (window.PdfClean) and Node (module.exports). */
(function (root) {
  "use strict";
  var LIST = /^\s*([-*•·▪◦‣]|\(?\d{1,3}[.)]|\(?[a-zA-Z][.)])\s+/;

  /* opts.keepParagraphs (default true): blank lines separate paragraphs and are kept.
     opts.keepLists (default true): lines that start with a bullet or a number stay on their own line.
     opts.joinHyphens (default true): "infor-\nmation" -> "information" when the next line starts lowercase.
     opts.removeInvisible (default true): strip zero-width spaces, soft hyphens and BOMs that PDFs often carry. */
  function clean(text, opts) {
    opts = opts || {};
    var keepPar = opts.keepParagraphs !== false, keepLists = opts.keepLists !== false;
    var joinHyph = opts.joinHyphens !== false, rmInv = opts.removeInvisible !== false;
    var s = (text || "").replace(/\r\n?/g, "\n").replace(/\f/g, "\n\n");
    var stats = { joinedLines: 0, joinedHyphens: 0, removedInvisible: 0 };
    if (rmInv) s = s.replace(/[\u200B\u200C\u200D\u2060\uFEFF\u00AD]/g, function () { stats.removedInvisible++; return ""; });
    s = s.replace(/[\u00A0\u202F]/g, " ");
    var paras = keepPar ? s.split(/\n[ \t]*\n+/) : [s];
    var out = paras.map(function (p) {
      var lines = p.split("\n").map(function (l) { return l.replace(/[ \t]+/g, " ").trim(); }).filter(function (l) { return l.length; });
      var res = "";
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (!res) { res = line; continue; }
        if (keepLists && LIST.test(line)) { res += "\n" + line; continue; }
        if (joinHyph && /\p{L}-$/u.test(res) && /^\p{Ll}/u.test(line)) {
          res = res.slice(0, -1) + line; stats.joinedHyphens++; continue;
        }
        if (/\p{L}-$/u.test(res) && /^\p{Lu}/u.test(line)) { res += line; stats.joinedLines++; continue; } // Jean-\nPaul -> Jean-Paul
        res += " " + line; stats.joinedLines++;
      }
      return res;
    }).filter(function (p) { return p.length; });
    return { text: out.join(keepPar ? "\n\n" : " ").replace(/ {2,}/g, " "), stats: stats };
  }
  var api = { clean: clean };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PdfClean = api;
})(typeof window !== "undefined" ? window : this);
