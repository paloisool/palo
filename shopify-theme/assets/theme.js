/* ~*~ Brootal Space theme js ~*~ */
(function () {
  'use strict';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* toast */
  var toastTimer;
  function toast(html) {
    var t = $('#toast');
    if (!t) return;
    t.innerHTML = html;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* sparkles on click */
  var layer = $('#sparkle-layer');
  if (layer && !reduceMotion) {
    var glyphs = ['✦', '✧', '★', '♥', '☆'];
    var colors = ['#ff2fa0', '#39ff14', '#28f5ff', '#fff', '#9d00ff'];
    document.addEventListener('click', function (e) {
      for (var i = 0; i < 6; i++) {
        var s = document.createElement('span');
        s.className = 'sparkle';
        s.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
        s.style.color = colors[Math.floor(Math.random() * colors.length)];
        s.style.left = (e.clientX + (Math.random() * 40 - 20)) + 'px';
        s.style.top = (e.clientY + (Math.random() * 30 - 15)) + 'px';
        layer.appendChild(s);
        setTimeout(function (el) { el.remove(); }, 950, s);
      }
    });
  }

  /* mood */
  var moodEl = $('[data-moods]');
  if (moodEl) {
    var moods = moodEl.getAttribute('data-moods').split(',').map(function (m) { return m.trim(); }).filter(Boolean);
    var moodText = $('[data-mood-text]', moodEl);
    var setMood = function () { moodText.textContent = moods[Math.floor(Math.random() * moods.length)]; };
    if (moods.length) { setMood(); setInterval(setMood, 8000); }
  }

  /* profile song player */
  var player = $('[data-songs]');
  if (player) {
    var songs = player.getAttribute('data-songs').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var songEl = $('[data-song-text]', player);
    var idx = 0;
    var setSong = function (i) {
      idx = (i + songs.length) % songs.length;
      songEl.textContent = songs[idx];
      songEl.style.animation = 'none';
      void songEl.offsetWidth;
      songEl.style.animation = '';
    };
    if (songs.length) {
      setSong(Math.floor(Math.random() * songs.length));
      $('[data-song-prev]', player).addEventListener('click', function () { setSong(idx - 1); });
      $('[data-song-next]', player).addEventListener('click', function () { setSong(idx + 1); });
      $('[data-song-play]', player).addEventListener('click', function () { player.classList.toggle('paused'); });
    }
  }

  /* cart count */
  function setCount(n) {
    $$('[data-cart-count]').forEach(function (el) { el.textContent = n; });
    var link = $('.cart-link');
    if (link) { link.classList.remove('bump'); void link.offsetWidth; link.classList.add('bump'); }
  }

  /* ajax add to cart */
  $$('form[data-product-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      if (!window.fetch || !window.FormData) return;
      e.preventDefault();
      var btn = form.querySelector('[type=submit]');
      if (btn) btn.disabled = true;
      fetch(window.theme.routes.cart_add_url, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: new FormData(form)
      })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.j.description || res.j.message || window.theme.strings.error);
          return fetch(window.theme.routes.cart_url + '.js', { headers: { 'Accept': 'application/json' } }).then(function (r) { return r.json(); });
        })
        .then(function (cart) {
          setCount(cart.item_count);
          toast(window.theme.strings.added + ' <a href="' + window.theme.routes.cart_url + '">→</a>');
        })
        .catch(function (err) { toast(String(err.message || window.theme.strings.error)); })
        .then(function () { if (btn && !btn.hasAttribute('data-sold-out')) btn.disabled = false; });
    });
  });

  /* product page: variant picker */
  var dataEl = $('[data-product-json]');
  var pform = $('.product-form');
  if (dataEl && pform) {
    var data = JSON.parse(dataEl.textContent);
    var idInput = $('[data-variant-id]', pform);
    var priceEl = $('[data-price]');
    var addBtn = $('[data-add-btn]', pform);
    var mainImg = $('[data-main-image] img');
    var radios = $$('input[data-option-index]', pform);

    var selected = function () {
      var vals = [];
      radios.forEach(function (r) { if (r.checked) vals[+r.dataset.optionIndex] = r.value; });
      return vals;
    };
    var match = function (vals) {
      return data.variants.find(function (v) { return v.options.every(function (o, i) { return o === vals[i]; }); });
    };
    var esc = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
    var markUnavailable = function (vals) {
      radios.forEach(function (r) {
        var test = vals.slice(); test[+r.dataset.optionIndex] = r.value;
        var v = match(test);
        r.closest('.pill').classList.toggle('unavailable', !v || !v.available);
      });
    };

    var update = function () {
      var vals = selected();
      var v = match(vals);
      markUnavailable(vals);
      if (!v) {
        addBtn.disabled = true;
        addBtn.setAttribute('data-sold-out', '');
        addBtn.textContent = window.theme.strings.soldOut;
        return;
      }
      idInput.value = v.id;
      priceEl.innerHTML = esc(v.price) + (v.compare ? ' <s>' + esc(v.compare) + '</s>' : '');
      addBtn.disabled = !v.available;
      if (v.available) addBtn.removeAttribute('data-sold-out'); else addBtn.setAttribute('data-sold-out', '');
      addBtn.textContent = v.available ? window.theme.strings.addToCart : window.theme.strings.soldOut;
      if (v.image && mainImg) { mainImg.removeAttribute('srcset'); mainImg.src = v.image; }
      if (window.history && history.replaceState) {
        var url = new URL(window.location.href);
        url.searchParams.set('variant', v.id);
        history.replaceState({}, '', url.toString());
      }
    };
    radios.forEach(function (r) { r.addEventListener('change', update); });
    if (radios.length) markUnavailable(selected());
  }

  /* product thumbnails */
  $$('[data-thumb]').forEach(function (b) {
    b.addEventListener('click', function () {
      var img = $('[data-main-image] img');
      if (!img) return;
      img.removeAttribute('srcset');
      img.src = b.getAttribute('data-src');
      $$('[data-thumb]').forEach(function (x) { x.classList.toggle('active', x === b); });
    });
  });

  /* collection sort */
  var sortSel = $('[data-sort-select]');
  if (sortSel) {
    sortSel.addEventListener('change', function () {
      var url = new URL(window.location.href);
      url.searchParams.set('sort_by', sortSel.value);
      url.searchParams.delete('page');
      window.location.href = url.toString();
    });
  }

  /* login: forgot password toggle */
  $$('[data-toggle-recover]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var r = $('#recover'), l = $('#LoginForm');
      if (r) r.classList.add('show');
      if (l) l.style.display = 'none';
    });
  });

  /* address country select default */
  $$('select[data-default]').forEach(function (s) {
    var d = s.getAttribute('data-default');
    if (d) s.value = d;
  });
})();
