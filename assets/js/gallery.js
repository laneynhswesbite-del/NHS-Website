/* Full-screen photo viewer for gallery.html.
   Each .gallery-item link points at the full-size photo; the viewer steps
   through every photo on the page in order, across events. */

(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
  var box = document.getElementById('lightbox');
  if (!items.length || !box) return;

  var img = box.querySelector('.lightbox__img');
  var eventLabel = box.querySelector('.lightbox__event');
  var counter = box.querySelector('.lightbox__counter');
  var closeBtn = box.querySelector('.lightbox__close');
  var prevBtn = box.querySelector('.lightbox__prev');
  var nextBtn = box.querySelector('.lightbox__next');
  var current = 0;
  var lastFocus = null;

  function preload(i) {
    var item = items[(i + items.length) % items.length];
    var p = new Image();
    p.src = item.getAttribute('href');
  }

  function show(i) {
    current = (i + items.length) % items.length;
    var item = items[current];
    var thumb = item.querySelector('img');
    // Show the already-loaded preview at once, then swap in the full photo.
    img.src = thumb.currentSrc || thumb.src;
    var full = new Image();
    var want = current;
    full.onload = function () { if (want === current) img.src = full.src; };
    full.src = item.getAttribute('href');
    img.alt = thumb.alt;
    eventLabel.textContent = item.getAttribute('data-event');
    counter.textContent = (current + 1) + ' / ' + items.length;
    preload(current + 1);
    preload(current - 1);
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    box.hidden = false;
    document.body.classList.add('lightbox-open');
    closeBtn.focus();
  }

  function close() {
    box.hidden = true;
    document.body.classList.remove('lightbox-open');
    img.removeAttribute('src');
    if (lastFocus) lastFocus.focus();
  }

  items.forEach(function (item, i) {
    item.addEventListener('click', function (e) {
      e.preventDefault();
      open(i);
    });
  });

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', function () { show(current - 1); });
  nextBtn.addEventListener('click', function () { show(current + 1); });

  // Clicking the dark backdrop (not the photo or buttons) closes the viewer.
  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.classList.contains('lightbox__figure')) close();
  });

  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
    else if (e.key === 'Tab') {
      // Keep keyboard focus inside the viewer.
      var focusable = [closeBtn, prevBtn, nextBtn];
      var idx = focusable.indexOf(document.activeElement);
      e.preventDefault();
      var next = e.shiftKey ? idx - 1 : idx + 1;
      focusable[(next + focusable.length) % focusable.length].focus();
    }
  });

  // Swipe left/right on phones.
  var startX = null;
  var startY = null;
  box.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    var dy = e.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      show(dx < 0 ? current + 1 : current - 1);
    } else if (dy > 80 && Math.abs(dy) > Math.abs(dx)) {
      close(); // swipe down to close
    }
  });
})();
