/* Gesso Ilumi — pequenas interações */
(function () {
  'use strict';

  // Ano atual no rodapé
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Lightbox da galeria
  var gallery = document.getElementById('gallery');
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbClose = document.getElementById('lbClose');

  function openLb(src, alt) {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLb() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    lbImg.src = '';
    document.body.style.overflow = '';
  }

  if (gallery && lb) {
    gallery.addEventListener('click', function (e) {
      var img = e.target.closest('img');
      if (!img) return;
      openLb(img.src, img.alt);
    });
    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLb();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lb.classList.contains('open')) closeLb();
    });
  }
})();
