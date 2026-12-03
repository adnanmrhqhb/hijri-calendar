/* Shared behaviour for the documentation pages: navigation, live examples, copy buttons. */
(function () {
  "use strict";

  var PAGES = [
    ["index.html", "Getting started"],
    ["features.html", "Features and demos"],
    ["integrations.html", "Use it in a website"],
    ["api.html", "API reference"]
  ];

  function el(tag, props) {
    return Object.assign(document.createElement(tag), props || {});
  }

  function buildNav() {
    var nav = document.querySelector(".sidebar");
    var here = location.pathname.split("/").pop() || "index.html";
    nav.appendChild(el("strong", { textContent: "<hijri-calendar>" }));
    PAGES.forEach(function (page) {
      var current = page[0] === here;
      nav.appendChild(el("a", { href: page[0], textContent: page[1], className: current ? "current" : "" }));
      if (!current) return;
      var sub = el("div", { className: "sub" });
      document.querySelectorAll("main h2[id]").forEach(function (h) {
        sub.appendChild(el("a", { href: "#" + h.id, textContent: h.firstChild.textContent.trim() }));
      });
      nav.appendChild(sub);
    });
  }

  function dedent(text) {
    var lines = text.replace(/^\s*\n/, "").replace(/\s+$/, "").split("\n");
    var indent = Math.min.apply(null, lines.filter(function (l) { return l.trim(); })
      .map(function (l) { return l.match(/^ */)[0].length; }));
    return lines.map(function (l) { return l.slice(indent); }).join("\n");
  }

  /* <template class="example"> is both the live demo and the code shown under it,
     so the two cannot drift apart. */
  function runExamples() {
    document.querySelectorAll("template.example").forEach(function (tpl) {
      var source = dedent(tpl.innerHTML).replace(/=""/g, "");
      var preview = el("div", { className: "preview" });
      var content = tpl.content.cloneNode(true);
      var scripts = Array.prototype.slice.call(content.querySelectorAll("script"));
      scripts.forEach(function (s) { s.remove(); });
      tpl.before(preview);
      preview.appendChild(content);
      scripts.forEach(function (s) { preview.appendChild(el("script", { textContent: s.textContent })); });
      var pre = el("pre");
      pre.appendChild(el("code", { textContent: source }));
      tpl.replaceWith(pre);
    });
  }

  /* <script type="text/plain" class="snippet"> is code to copy, not to run. */
  function showSnippets() {
    document.querySelectorAll("script.snippet").forEach(function (s) {
      var pre = el("pre");
      pre.appendChild(el("code", { textContent: dedent(s.textContent).replace(/<\\\//g, "</") }));
      s.replaceWith(pre);
    });
  }

  function addCopyButtons() {
    document.querySelectorAll("main pre").forEach(function (pre) {
      var box = el("div", { className: "code" });
      var button = el("button", { type: "button", className: "copy", textContent: "Copy" });
      button.addEventListener("click", function () {
        navigator.clipboard.writeText(pre.textContent).then(
          function () { button.textContent = "Copied"; },
          function () { button.textContent = "Select and copy"; }
        );
        setTimeout(function () { button.textContent = "Copy"; }, 1500);
      });
      pre.before(box);
      box.append(pre, button);
    });
  }

  runExamples();
  showSnippets();
  addCopyButtons();
  buildNav();
})();
