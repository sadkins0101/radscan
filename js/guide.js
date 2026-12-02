/* The guides (sds200-*.html): one page for both apps, like the front page. Loaded in the head, so the right app's
   steps show from the first paint.

   Which app: "?android" or "?ios" in the address, then the choice made on this site before (localStorage,
   radscan.platform, shared with the front page), then an Android device gets Android, else iPhone and iPad.
   Without JavaScript both apps' steps show, each in a panel under its own label, and the switch stays hidden.

   The switch (buttons with data-platform-set) shows the other app's steps, points links that have data-android="…"
   at their Android address (the support and privacy pages, the other guides), remembers the choice for the whole
   site, and puts it in the address so the page can be linked to either way. */
(function () {
  var root = document.documentElement, q = location.search.toLowerCase(), p = null;
  root.classList.add('js');
  if (/[?&]android\b/.test(q)) p = 'android'; else if (/[?&]ios\b/.test(q)) p = 'ios';
  if (!p) { try { p = localStorage.getItem('radscan.platform'); } catch (e) {} }
  if (p !== 'android' && p !== 'ios') p = /android/i.test(navigator.userAgent) ? 'android' : 'ios';
  root.setAttribute('data-platform', p);

  document.addEventListener('DOMContentLoaded', function () {
    var links = document.querySelectorAll('a[data-android]');
    links.forEach(function (a) { a.setAttribute('data-ios', a.getAttribute('href')); });
    function show(p, byHand) {
      root.setAttribute('data-platform', p);
      links.forEach(function (a) { a.setAttribute('href', a.getAttribute(p === 'android' ? 'data-android' : 'data-ios')); });
      document.querySelectorAll('[data-platform-set]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-platform-set') === p));
      });
      if (!byHand) return;
      try { localStorage.setItem('radscan.platform', p); } catch (e) {}
      try { history.replaceState(null, '', location.pathname + '?' + p + location.hash); } catch (e) {}
    }
    document.querySelectorAll('[data-platform-set]').forEach(function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-platform-set'), true); });
    });
    show(root.getAttribute('data-platform') === 'android' ? 'android' : 'ios', false);
  });
})();
