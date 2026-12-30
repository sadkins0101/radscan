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

  /* A diagram in a box (details.flow-card, the Tailscale guide): the box's button opens the diagram full size in a
     dialog, closed by its button, Esc or a click outside, and focus goes back to the box. Without JavaScript, or a
     browser without <dialog>, the box opens in place instead. */
  document.addEventListener('DOMContentLoaded', function () {
    if (typeof HTMLDialogElement !== 'function') return;
    document.querySelectorAll('details.flow-card').forEach(function (box, n) {
      var sum = box.querySelector('summary'), fig = box.querySelector('figure'), title = box.querySelector('.flow-card-title');
      if (!sum || !fig) return;
      var dlg = document.createElement('dialog'), id = 'flow-dialog-title-' + n;
      dlg.className = 'flow-dialog';
      dlg.setAttribute('aria-labelledby', id);
      dlg.innerHTML = '<div class="flow-dialog-in"><div class="flow-dialog-head"><p class="flow-dialog-title" id="' + id + '"></p>' +
        '<button type="button" class="flow-close" aria-label="Close">\u00d7</button></div></div>';
      dlg.querySelector('.flow-dialog-title').textContent = title ? title.textContent : '';
      dlg.firstChild.appendChild(fig);
      document.body.appendChild(dlg);
      sum.addEventListener('click', function (e) {
        e.preventDefault();
        root.classList.add('flow-open');
        dlg.showModal();
      });
      dlg.querySelector('.flow-close').addEventListener('click', function () { dlg.close(); });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
      // A link inside (such as "See how") closes the dialog and goes where it points, rather than back to the box.
      var toLink = false;
      dlg.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function () { toLink = true; root.classList.remove('flow-open'); dlg.close(); });
      });
      dlg.addEventListener('close', function () {
        root.classList.remove('flow-open');
        if (!toLink) sum.focus();
        toLink = false;
      });
    });
  });
})();
