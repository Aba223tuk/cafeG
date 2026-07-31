/* ═══════════════════════════════════════════════════════════
   GOTHAM CITY BILLIARDS CLUB — interactions & reservations
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── Business hours: [open, close] in 24h; close > 24 = past midnight ── */
  var HOURS = {
    0: [11, 24], // Sun
    1: [11, 24], // Mon
    2: [11, 24], // Tue
    3: [11, 24], // Wed
    4: [11, 24], // Thu
    5: [11, 25], // Fri (1 AM)
    6: [11, 25]  // Sat (1 AM)
  };

  var TABLE_TYPES = {
    diamond:   { label: 'Diamond Pro/Am', tables: range(1, 14) },
    goldcrown: { label: 'Gold Crown III', tables: [15, 16] },
    pingpong:  { label: 'Private Ping Pong Room', tables: [] }
  };

  function range(a, b) {
    var out = [];
    for (var i = a; i <= b; i++) out.push(i);
    return out;
  }

  /* ── Nav: burger + scrolled state ─────────────── */
  var nav = document.getElementById('nav');
  var burger = document.getElementById('navBurger');
  var links = document.getElementById('navLinks');

  burger.addEventListener('click', function () {
    var open = links.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });

  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      links.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  var onScroll = function () {
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Reveal on scroll ─────────────────────────── */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ── Animated counters ────────────────────────── */
  var counters = document.querySelectorAll('.stat__num');
  var countIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      countIO.unobserve(entry.target);
      animateCount(entry.target);
    });
  }, { threshold: 0.6 });
  counters.forEach(function (el) { countIO.observe(el); });

  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1400;
    var start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ── Hero parallax (subtle, pointer only) ─────── */
  var hero = document.getElementById('hero');
  var balls = document.querySelectorAll('.hero__balls .ball');
  if (window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('mousemove', function (e) {
      var cx = (e.clientX / window.innerWidth - 0.5);
      var cy = (e.clientY / window.innerHeight - 0.5);
      balls.forEach(function (ball, i) {
        var depth = (i + 1) * 8;
        ball.style.marginLeft = cx * depth + 'px';
        ball.style.marginTop = cy * depth + 'px';
      });
    });
  }

  /* ── Today's hours highlight ──────────────────── */
  var today = new Date().getDay();
  var todayRow = document.querySelector('#hoursTable tr[data-day="' + today + '"]');
  if (todayRow) todayRow.classList.add('is-today');

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ═══════════ RESERVATIONS ═══════════ */
  var form = document.getElementById('resForm');
  var tableGrid = document.getElementById('tableGrid');
  var dateInput = document.getElementById('resDate');
  var timeSelect = document.getElementById('resTime');
  var hoursHint = document.getElementById('hoursHint');
  var submitBtn = document.getElementById('resSubmit');
  var selectedTable = null;

  /* Min date = today, max = 60 days out */
  var now = new Date();
  dateInput.min = toISODate(now);
  var max = new Date(now);
  max.setDate(max.getDate() + 60);
  dateInput.max = toISODate(max);
  dateInput.value = toISODate(now);

  function toISODate(d) {
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  /* Build table-number grid for the chosen type */
  function currentType() {
    return form.querySelector('input[name="tableType"]:checked').value;
  }

  function buildTableGrid() {
    var type = currentType();
    var cfg = TABLE_TYPES[type];
    tableGrid.innerHTML = '';
    selectedTable = null;

    if (type === 'pingpong') {
      var btn = makeTableBtn('Private Room — reserved whole', 'room');
      btn.classList.add('tablebtn--room', 'is-selected');
      selectedTable = 'room';
      tableGrid.appendChild(btn);
      return;
    }

    var anyBtn = makeTableBtn('Any', 'any');
    anyBtn.classList.add('is-selected');
    selectedTable = 'any';
    tableGrid.appendChild(anyBtn);

    cfg.tables.forEach(function (n) {
      tableGrid.appendChild(makeTableBtn(String(n), String(n)));
    });
  }

  function makeTableBtn(label, value) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tablebtn';
    btn.textContent = label;
    btn.setAttribute('data-value', value);
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', function () {
      tableGrid.querySelectorAll('.tablebtn').forEach(function (b) {
        b.classList.remove('is-selected');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-pressed', 'true');
      selectedTable = value;
    });
    return btn;
  }

  form.querySelectorAll('input[name="tableType"]').forEach(function (radio) {
    radio.addEventListener('change', buildTableGrid);
  });
  buildTableGrid();

  /* Time slots from the day's hours (last start = 1h before close) */
  function buildTimeSlots() {
    var d = dateInput.value ? new Date(dateInput.value + 'T12:00:00') : new Date();
    var day = d.getDay();
    var span = HOURS[day];
    timeSelect.innerHTML = '';

    for (var h = span[0]; h <= span[1] - 1; h += 0.5) {
      var opt = document.createElement('option');
      opt.value = fmt24(h);
      opt.textContent = fmt12(h);
      timeSelect.appendChild(opt);
    }
    /* sensible default: 7 PM */
    timeSelect.value = '19:00';
    if (!timeSelect.value) timeSelect.selectedIndex = 0;

    var closeLabel = span[1] === 24 ? '12 AM' : '1 AM';
    hoursHint.textContent = 'Open ' + dayName(day) + ' 11 AM – ' + closeLabel +
      ' · last reservation starts 1 hour before close';
  }

  function fmt24(h) {
    var hh = Math.floor(h) % 24;
    var mm = h % 1 ? '30' : '00';
    return String(hh).padStart(2, '0') + ':' + mm;
  }
  function fmt12(h) {
    var hh = Math.floor(h) % 24;
    var mm = h % 1 ? ':30' : ':00';
    var ampm = hh >= 12 ? 'PM' : 'AM';
    var disp = hh % 12 === 0 ? 12 : hh % 12;
    return disp + mm + ' ' + ampm;
  }
  function dayName(i) {
    return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][i];
  }

  dateInput.addEventListener('change', buildTimeSlots);
  buildTimeSlots();

  /* ── Submit ───────────────────────────────────── */
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var name = document.getElementById('resName');
    var phone = document.getElementById('resPhone');
    var valid = true;

    [name, phone, dateInput].forEach(function (el) {
      el.classList.remove('is-error');
      if (!el.value.trim()) { el.classList.add('is-error'); valid = false; }
    });
    if (phone.value && phone.value.replace(/\D/g, '').length < 10) {
      phone.classList.add('is-error');
      valid = false;
    }
    if (!valid) {
      form.querySelector('.is-error').focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add('btn--racking');
    submitBtn.querySelector('.btn__label').textContent = 'Racking it up…';

    var type = currentType();
    var booking = {
      ref: makeRef(),
      type: TABLE_TYPES[type].label,
      table: selectedTable === 'any' ? 'First available' :
             selectedTable === 'room' ? 'Private room' :
             'Table ' + selectedTable,
      date: dateInput.value,
      time: timeSelect.options[timeSelect.selectedIndex].textContent,
      duration: document.getElementById('resDuration')
                  .options[document.getElementById('resDuration').selectedIndex].textContent,
      players: document.getElementById('resPlayers').value,
      name: name.value.trim(),
      phone: phone.value.trim(),
      email: document.getElementById('resEmail').value.trim(),
      notes: document.getElementById('resNotes').value.trim(),
      createdAt: new Date().toISOString()
    };

    /* keep a local record of requests */
    try {
      var log = JSON.parse(localStorage.getItem('gcb-reservations') || '[]');
      log.push(booking);
      localStorage.setItem('gcb-reservations', JSON.stringify(log.slice(-20)));
    } catch (err) { /* private mode — no problem */ }

    setTimeout(function () {
      showConfirmation(booking);
      submitBtn.disabled = false;
      submitBtn.classList.remove('btn--racking');
      submitBtn.querySelector('.btn__label').textContent = 'Request Reservation';
      form.reset();
      dateInput.value = toISODate(new Date());
      buildTableGrid();
      buildTimeSlots();
    }, 900);
  });

  function makeRef() {
    var chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    var out = 'GCB-';
    for (var i = 0; i < 5; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  /* ── Confirmation modal ───────────────────────── */
  var modal = document.getElementById('resModal');
  var modalRef = document.getElementById('modalRef');
  var modalDetails = document.getElementById('modalDetails');

  function showConfirmation(b) {
    modalRef.textContent = b.ref;
    var prettyDate = new Date(b.date + 'T12:00:00').toLocaleDateString(undefined, {
      weekday: 'short', month: 'short', day: 'numeric'
    });
    modalDetails.innerHTML = '';
    [
      ['Table', b.type + ' · ' + b.table],
      ['When', prettyDate + ' · ' + b.time],
      ['Length', b.duration],
      ['Players', b.players],
      ['Name', b.name]
    ].forEach(function (pair) {
      var dt = document.createElement('dt');
      dt.textContent = pair[0];
      var dd = document.createElement('dd');
      dd.textContent = pair[1];
      modalDetails.appendChild(dt);
      modalDetails.appendChild(dd);
    });
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.querySelector('.btn').focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  modal.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-close')) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
})();
