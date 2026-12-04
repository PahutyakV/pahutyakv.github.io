// Documentation pages: copy buttons, mobile menu, "On this page" highlighting.
(function () {
  // Copy button on every code block
  document.querySelectorAll('.code-block').forEach(function (block) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'Copy';
    btn.addEventListener('click', function () {
      var text = block.querySelector('code').innerText;
      navigator.clipboard.writeText(text).then(function () {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1500);
      });
    });
    block.appendChild(btn);
  });

  // Mobile: the sidebar is collapsed behind the Menu button
  var menuBtn = document.querySelector('.docs-menu-btn');
  var sidebar = document.getElementById('docs-sidebar');
  if (menuBtn && sidebar) {
    menuBtn.addEventListener('click', function () {
      var open = sidebar.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
      if (open) sidebar.scrollIntoView({ block: 'nearest' });
    });
  }

  // Highlight the section currently in view in "On this page"
  var tocLinks = document.querySelectorAll('.docs-toc a');
  if (!tocLinks.length || !('IntersectionObserver' in window)) return;
  var byId = {};
  tocLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var headings = Array.prototype.filter.call(document.querySelectorAll('.docs-article h2, .docs-article h3'), function (h) { return byId[h.id]; });
  var visible = new Set();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
    var current = headings.find(function (h) { return visible.has(h); });
    if (!current) return;
    tocLinks.forEach(function (a) { a.classList.remove('is-current'); });
    byId[current.id].classList.add('is-current');
  }, { rootMargin: '-80px 0px -65% 0px' });
  headings.forEach(function (h) { io.observe(h); });
})();
