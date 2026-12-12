(function () {
  var S = window.SITE || {};
  var DEMO = window.PROPERTIES || [];
  var API = window.API || {};

  function money(n) { return new Intl.NumberFormat("en-US").format(Math.round(Number(n) || 0)); }
  function toast(msg, kind) {
    var el = document.getElementById("siteToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "siteToast";
      el.className = "sitettoast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = String(msg || "");
    el.className = "sitettoast show" + (kind === "err" ? " err" : "");
    clearTimeout(el._hide);
    el._hide = setTimeout(function () { el.className = "sitettoast"; }, 4200);
  }
  window.toast = toast;
  function enMode() { return document.documentElement.lang === "en"; }
  function tArea(s) {
    if (!enMode() || s == null) return s;
    var d = window.EN_DICT || {};
    return d[String(s).trim()] || s;
  }
  function arD(iso) {
    var d = iso instanceof Date ? iso : new Date(iso);
    if (!d || isNaN(d.getTime())) return "";
    return d.toLocaleDateString(enMode() ? "en-GB" : "ar-EG", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Cairo" });
  }
  function arDT(iso) {
    var d = iso instanceof Date ? iso : new Date(iso);
    if (!d || isNaN(d.getTime())) return "";
    return arD(d) + (enMode() ? ", " : "، ") + d.toLocaleTimeString(enMode() ? "en-GB" : "ar-EG", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo" });
  }
  window.arD = arD; window.arDT = arDT;
  function arNum(n, frac) { try { return Number(n).toLocaleString(enMode() ? "en-GB" : "ar-EG", { minimumFractionDigits: frac || 0, maximumFractionDigits: frac || 0 }); } catch (e) { return String(n); } }
  window.arNum = arNum;
  function agoText(iso) {
    if (!iso) return "";
    var d = new Date(iso), diff = Date.now() - d.getTime();
    if (isNaN(diff)) return "";
    var m = Math.floor(diff / 60000);
    if (m < 1) return "دلوقتي";
    if (m < 60) return "قبل " + arNum(m) + " دقيقة";
    var h = Math.floor(m / 60);
    if (h < 24) return "قبل " + arNum(h) + " ساعة";
    var dd = Math.floor(h / 24);
    if (dd === 1) return "امبارح";
    if (dd < 30) return "قبل " + arNum(dd) + " يوم";
    return "من " + arD(d);
  }
  function priceText(p) {
    var unit = p.price_unit ? " / " + p.price_unit : "";
    return money(p.price) + (enMode() ? " EGP" : " ج.م") + unit;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function wireSite() {
    var map = { phone: "phone", email: "email", address: "address", hours: "hours", license: "license", brand: "brand", brandEn: "brandEn" };
    Object.keys(map).forEach(function (k) {
      document.querySelectorAll("[data-site=" + k + "]").forEach(function (el) {
        var val = S[map[k]] || "";
        el.textContent = val;
        if (k === "phone" && S.phone) el.setAttribute("href", "tel:" + S.phone.replace(/\s/g, ""));
        if (k === "email" && S.email) el.setAttribute("href", "mailto:" + S.email);
        if (!val) {
          var row = el.closest(".crow") || el.closest("p") || el;
          row.style.display = "none";
        }
      });
    });
  }
  function initNav() {
    var b = document.querySelector(".burger"), m = document.querySelector(".mnav");
    if (b && m) b.addEventListener("click", function () { m.classList.toggle("open"); });
    var y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
  }
  function alertsLink() {
    return '<a class="btn o sm alerts-link" href="alerts.html">تنبيهاتي<span class="alerts-dot" style="display:none;color:#c2185b"> ●</span></a>';
  }
  function favLink() {
    var n = favCountDrops();
    return '<a class="btn o sm" href="favorites.html">المفضلة' + (n ? ' <b style="color:#c2185b">●</b>' : '') + '</a>';
  }
  async function initAuthSlot() {
    var slot = document.getElementById("authSlot");
    if (!slot || !API.Auth) return null;
    var s = await API.Auth.current();
    if (s) { API.touchPresence(); }
    var html;
    if (s) {
      html = favLink() + alertsLink() + '<a class="btn o sm" href="messages.html">رسايلي</a><a class="btn o sm" href="my-listings.html">وحداتي</a><a class="btn p sm" href="add-listing.html">أضف وحدتك</a>';
    } else {
      html = favLink() + '<a class="btn o sm" href="login.html">دخول</a><a class="btn g sm" href="login.html?mode=signup">أضف وحدتك</a>';
    }
    slot.innerHTML = html;
    if (s) {
      API.unreadCount().then(function (n) {
        if (!n) return;
        document.querySelectorAll(".alerts-dot").forEach(function (d) { d.style.display = "inline"; });
      });
    }
    var mnav = document.querySelector(".mnav");
    if (mnav) {
      var acc = mnav.querySelector(".mnav-account");
      if (!acc) { acc = document.createElement("div"); acc.className = "mnav-account"; mnav.appendChild(acc); }
      acc.innerHTML = html;
    }
    return s;
  }
  function specsHtml(p) {
    var out = [];
    if (p.beds) out.push("<span><i>◼</i>" + p.beds + (enMode() ? (Number(p.beds) > 1 ? " bedrooms" : " bedroom") : " غرف") + "</span>");
    if (p.baths) out.push("<span><i>◼</i>" + p.baths + (enMode() ? " bathrooms" : " حمام") + "</span>");
    if (p.size) out.push("<span><i>◼</i>" + p.size + (enMode() ? " m²" : " م²") + "</span>");
    if (p.delivery) out.push("<span><i>◼</i>" + esc(p.delivery) + "</span>");
    return out.join("");
  }
  function imgOf(p) {
    if (p.images && p.images.length) return p.images[0];
    return p.img || "assets/img/facade.jpg";
  }
  /* ---------------- favorites ---------------- */
  var FAV_KEY = "aqar_favs_v1";
  var byId = {};
  var PROMOTED = {};
  function favAll() { try { return JSON.parse(localStorage.getItem(FAV_KEY) || "{}") || {}; } catch (e) { return {}; } }
  function favWrite(o) { try { localStorage.setItem(FAV_KEY, JSON.stringify(o)); } catch (e) {} }
  function favHas(id) { return !!favAll()[id]; }
  function favList() {
    var a = favAll();
    return Object.keys(a).map(function (k) { return Object.assign({ id: k }, a[k]); }).sort(function (x, y) { return (y.at || 0) - (x.at || 0); });
  }
  function favToggle(p) {
    var all = favAll();
    if (all[p.id]) { delete all[p.id]; }
    else { all[p.id] = { price: Number(p.price) || 0, title: p.title || "", area: p.area || "", img: imgOf(p), at: Date.now() }; }
    favWrite(all);
    return !!all[p.id];
  }
  function favDropped(p) {
    var f = favAll()[p.id];
    return !!(f && f.price && p.price && Number(p.price) < Number(f.price));
  }
  function noteDrop(id) { var a = favAll(); if (a[id] && !a[id].drop) { a[id].drop = true; favWrite(a); } }
  function clearDropFlags() { var a = favAll(); var ch = false; Object.keys(a).forEach(function (k) { if (a[k].drop) { delete a[k].drop; ch = true; } }); if (ch) favWrite(a); }
  function favCountDrops() { var a = favAll(); return Object.keys(a).filter(function (k) { return a[k].drop; }).length; }
  function favBtnHtml(id) {
    var on = favHas(id);
    return '<button class="favbtn' + (on ? " on" : "") + '" type="button" data-fav="' + esc(id) + '" aria-pressed="' + (on ? "true" : "false") + '" aria-label="أضف للمفضلة">' + (on ? "♥" : "♡") + '</button>';
  }
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-fav]") : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    var id = b.getAttribute("data-fav");
    var on = favToggle(byId[id] || { id: id });
    b.classList.toggle("on", on);
    if (b.hasAttribute("data-fav-label")) b.textContent = on ? "♥ في المفضلة" : "♡ أضف للمفضلة";
    else b.textContent = on ? "♥" : "♡";
    b.setAttribute("aria-pressed", on ? "true" : "false");
    window.dispatchEvent(new CustomEvent("favchange", { detail: { id: id, on: on } }));
  }, true);

  /* ---------------- compare ---------------- */
  var CMP_KEY = "aqar_compare_v1";
  function cmpAll() { try { return JSON.parse(localStorage.getItem(CMP_KEY) || "[]") || []; } catch (e) { return []; } }
  function cmpWrite(a) { try { localStorage.setItem(CMP_KEY, JSON.stringify(a.slice(0, 3))); } catch (e) {} }
  function cmpHas(id) { return cmpAll().indexOf(id) > -1; }
  function cmpToggle(id) {
    var a = cmpAll(), i = a.indexOf(id), full = false;
    if (i > -1) a.splice(i, 1);
    else { if (a.length >= 3) full = true; else a.push(id); }
    if (!full) cmpWrite(a);
    return { on: a.indexOf(id) > -1, list: a, full: full };
  }
  function cmpBtnHtml(id) {
    var on = cmpHas(id);
    return '<button class="cmpbtn' + (on ? " on" : "") + '" type="button" data-cmp="' + esc(id) + '" aria-label="أضف للمقارنة">⇄</button>';
  }
  function cmpBar() {
    var a = cmpAll();
    var bar = document.getElementById("cmpBar");
    if (!a.length) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "cmpBar";
      bar.className = "cmpbar";
      document.body.appendChild(bar);
    }
    bar.innerHTML = '<span>المقارنة: <b>' + a.length + '</b> من 3</span>' +
      '<a class="btn p sm" href="compare.html">قارن</a>' +
      '<button class="btn o sm" type="button" id="cmpClear">مسح</button>';
    var clr = document.getElementById("cmpClear");
    if (clr) clr.addEventListener("click", function () { cmpWrite([]); document.querySelectorAll("[data-cmp]").forEach(function (b) { b.classList.remove("on"); }); cmpBar(); });
  }
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-cmp]") : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    var id = b.getAttribute("data-cmp");
    var r = cmpToggle(id);
    if (r.full) { toast("المقارنة بتاخد 3 وحدات بس. امسح وحدة الأول."); return; }
    b.classList.toggle("on", r.on);
    if (b.hasAttribute("data-cmp-label")) b.textContent = r.on ? "✓ في المقارنة" : "⇄ ضيف للمقارنة";
    cmpBar();
  }, true);

  function cardHtml(p) {
    byId[p.id] = p;
    var href = "property.html?id=" + encodeURIComponent(p.id);
    var drop = favDropped(p);
    if (drop) noteDrop(p.id);
    return '<article class="pcard">' +
      favBtnHtml(p.id) +
      cmpBtnHtml(p.id) +
      '<a class="ph" href="' + href + '"><img src="' + esc(imgOf(p)) + '" alt="' + esc(p.title) + '" loading="lazy">' +
      '<div class="badges">' + (PROMOTED[p.id] ? '<span class="bdg" style="background:#b8860b;color:#fff">مميّز ★</span>' : '') + '<span class="bdg gold">' + esc(p.purpose) + '</span><span class="bdg">' + esc(p.type) + '</span>' + (p.verified ? '<span class="bdg" style="background:#1f7a4d">موثّق ✓</span>' : '') + (drop ? '<span class="bdg drop">نزل السعر</span>' : '') + '</div></a>' +
      '<div class="body"><div class="price">' + priceText(p) + '</div>' +
      '<h3><a href="' + href + '">' + esc(p.title) + '</a></h3>' +
      '<div class="loc">📍 ' + esc(tArea(p.area)) + (p.city ? " - " + esc(tArea(p.city)) : "") + '</div>' +
      '<div class="specs">' + specsHtml(p) + '</div></div></article>';
  }
  function renderInto(el, items) { if (el) el.innerHTML = items.map(cardHtml).join(""); }

  /* حالة فاضية: مفيش إعلانات خالص، أو مفيش نتائج للفلتر */
  function emptyListingsHtml(mode) {
    var en = enMode();
    if (mode === "filter") {
      return '<h3 style="color:var(--navy);margin-bottom:6px">' + (en ? "No properties match these filters" : "مفيش وحدات مطابقة للفلتر ده") + '</h3>' +
        '<p>' + (en ? "Try widening the budget or changing the area." : "جرّب توسّع الميزانية أو تغيّر المنطقة.") + '</p>' +
        '<a class="btn o" style="margin-top:14px" href="properties.html">' + (en ? "Show all properties" : "شوف كل الوحدات") + '</a>';
    }
    return '<h3 style="color:var(--navy);margin-bottom:6px">' + (en ? "No listings yet" : "لسه مفيش إعلانات") + '</h3>' +
      '<p style="max-width:540px;margin:8px auto 0;line-height:1.9">' + (en
        ? "The first property published and reviewed will appear here. You can list yours for sale or rent now."
        : "أول وحدة تتنشر وتتراجع هتظهر هنا. تقدر تعرض وحدتك للبيع أو الإيجار دلوقتي.") + '</p>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:16px">' +
        '<a class="btn p" href="add-listing.html">' + (en ? "List your property" : "اعرض وحدتك") + '</a>' +
        '<a class="btn o" href="estimate.html">' + (en ? "Estimate your price" : "قدّر سعر وحدتك") + '</a>' +
      '</div>';
  }

  /* ---------------- home ---------------- */
  async function initHome() {
    var grid = document.getElementById("featured");
    var stat = document.getElementById("statTotal");
    var chips = document.getElementById("areaChips");
    var items = DEMO.slice(0, 6);
    var total = DEMO.length;
    var areas = {};
    DEMO.forEach(function (p) { areas[p.area] = (areas[p.area] || 0) + 1; });
    if (API.enabled) {
      try {
        var r = await API.list({ limit: 6 });
        if (r.items.length) { items = r.items; }
        var c = await API.count();
        if (c) total = c;
        var all = await API.list({ limit: 200 });
        areas = {};
        all.items.forEach(function (p) { areas[p.area] = (areas[p.area] || 0) + 1; });
      } catch (e) { console.warn("fallback to demo", e.message); }
    }
    renderInto(grid, items);
    if (stat) stat.textContent = total;
    var homeEmpty = document.getElementById("featuredEmpty");
    var homeHead = document.getElementById("featuredHead");
    if (homeHead) homeHead.style.display = items.length ? "" : "none";
    if (grid) grid.style.display = items.length ? "" : "none";
    if (homeEmpty) {
      if (items.length) { homeEmpty.style.display = "none"; }
      else { homeEmpty.innerHTML = emptyListingsHtml("none"); homeEmpty.style.display = "block"; }
    }
    if (chips) {
      chips.innerHTML = Object.keys(areas).sort(function (a, b) { return areas[b] - areas[a]; }).map(function (a) {
        return '<a class="chip" href="properties.html?area=' + encodeURIComponent(a) + '">' + esc(a) + ' <b style="color:var(--gold-d)">' + areas[a] + '</b></a>';
      }).join("");
    }
    var areasSec = document.getElementById("areasSection");
    if (areasSec) areasSec.style.display = Object.keys(areas).length ? "" : "none";
    var form = document.getElementById("quickSearch");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = [];
      ["area", "purpose", "type"].forEach(function (k) {
        var v = form.querySelector('[name="' + k + '"]');
        if (v && v.value.trim()) q.push(k + "=" + encodeURIComponent(v.value.trim()));
      });
      window.location.href = "properties.html" + (q.length ? "?" + q.join("&") : "");
    });
  }

  /* ---------------- listings ---------------- */
  var LISTMAP = null;
  function mapBase(el) {
    if (!window.L) return null;
    if (LISTMAP && LISTMAP.getContainer() === el) return LISTMAP;
    if (LISTMAP) { try { LISTMAP.remove(); } catch (e) {} }
    LISTMAP = L.map(el, { scrollWheelZoom: false }).setView([30.04, 31.24], 11);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "خريطة © OpenStreetMap" }).addTo(LISTMAP);
    LISTMAP._marks = [];
    return LISTMAP;
  }
  function mapDraw(map, items) {
    if (!map) return;
    (map._marks || []).forEach(function (m) { m.remove(); });
    map._marks = [];
    var pts = [];
    (items || []).forEach(function (p) {
      if (!window.GEO) return;
      var c = GEO.coordsFor(p.area, p.city, p.id);
      var mk = L.marker(c).addTo(map);
      mk.bindPopup("<b>" + esc(p.title) + "</b><br>" + priceText(p) + '<br><a href="property.html?id=' + encodeURIComponent(p.id) + '">تفاصيل الوحدة</a>');
      map._marks.push(mk);
      pts.push(c);
    });
    if (pts.length === 1) map.setView(pts[0], 13);
    else if (pts.length) map.fitBounds(pts, { padding: [30, 30], maxZoom: 13 });
  }
  async function initListings() {
    var params = new URLSearchParams(window.location.search);
    var state = {
      area: params.get("area") || "", purpose: params.get("purpose") || "",
      type: params.get("type") || "", budget: params.get("budget") || "",
      beds: params.get("beds") || "", sort: params.get("sort") || "new",
      furnished: params.get("furnished") || ""
    };
    var els = {
      area: document.getElementById("fArea"), type: document.getElementById("fType"),
      budget: document.getElementById("fBudget"), beds: document.getElementById("fBeds"),
      sort: document.getElementById("fSort"), furnished: document.getElementById("fFurnished")
    };
    var grid = document.getElementById("listings"), countEl = document.getElementById("count"), empty = document.getElementById("empty");
    var types = ["شقة", "فيلا", "تاون هاوس", "مكتب", "محل", "شاليه", "أرض", "عمارة", "مخزن"];
    if (els.type) els.type.innerHTML = '<option value="">كل الأنواع</option>' + types.map(function (t) { return '<option value="' + t + '">' + t + '</option>'; }).join("");
    if (els.area) els.area.value = state.area;
    if (els.type) els.type.value = state.type;
    if (els.budget) els.budget.value = state.budget;
    if (els.beds) els.beds.value = state.beds;
    if (els.sort) els.sort.value = state.sort;
    if (els.furnished) els.furnished.value = state.furnished;

    document.querySelectorAll("[data-purpose]").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-purpose") === state.purpose);
      b.addEventListener("click", function (e) { e.preventDefault(); state.purpose = b.getAttribute("data-purpose"); apply(); });
    });
    var searchForm = document.getElementById("areaSearch");
    if (searchForm) searchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = document.getElementById("fArea");
      state.area = v ? v.value.trim() : "";
      apply();
    });
    Object.keys(els).forEach(function (k) {
      if (els[k] && k !== "area") els[k].addEventListener("change", function () { state[k] = els[k].value; apply(); });
    });

    function budgetRange(v) {
      if (!v) return {};
      var parts = v.split("-");
      return { minPrice: Number(parts[0]) || 0, maxPrice: parts[1] ? Number(parts[1]) : 0 };
    }
    function demoFilter() {
      var b = budgetRange(state.budget);
      var list = DEMO.filter(function (p) {
        if (state.purpose && p.purpose !== state.purpose) return false;
        if (state.type && p.type !== state.type) return false;
        if (state.area && (p.area + " " + (p.city || "")).indexOf(state.area) < 0) return false;
        if (state.beds && (p.beds || 0) < Number(state.beds)) return false;
        if (state.purpose !== "إيجار" && b.maxPrice && (p.price < b.minPrice || p.price > b.maxPrice)) return false;
        return true;
      });
      list.sort(function (x, y) {
        if (state.sort === "price-asc") return x.price - y.price;
        if (state.sort === "price-desc") return y.price - x.price;
        if (state.sort === "size") return y.size - x.size;
        return 0;
      });
      return { items: list, total: list.length };
    }
    var saveBtn = document.getElementById("saveSearchBtn");
    if (saveBtn) saveBtn.addEventListener("click", async function () {
      var s = null;
      try { s = await API.Auth.current(); } catch (e) {}
      if (!s) { window.location.href = "login.html?next=" + encodeURIComponent("properties.html" + window.location.search); return; }
      var b = budgetRange(state.budget);
      saveBtn.disabled = true;
      saveBtn.textContent = "بنحفظ…";
      try {
        await API.saveSearch({ area: state.area, purpose: state.purpose, type: state.type, beds: state.beds, minPrice: b.minPrice, maxPrice: b.maxPrice });
        saveBtn.textContent = "✓ اتحفظ — هتلاقيه في تنبيهاتي";
        saveBtn.classList.remove("o");
      } catch (e) {
        saveBtn.disabled = false;
        saveBtn.textContent = "🔔 احفظ البحث ده";
      }
    });

    var mapBtn = document.getElementById("mapToggle"), mapWrap = document.getElementById("mapWrap"), mapEl = document.getElementById("listMap");
    var mapOn = false, lastItems = [];
    if (mapBtn && mapWrap && mapEl) mapBtn.addEventListener("click", function () {
      mapOn = !mapOn;
      mapWrap.style.display = mapOn ? "block" : "none";
      mapBtn.textContent = mapOn ? "🗺️ اخفي الخريطة" : "🗺️ اعرض على الخريطة";
      if (!mapOn) return;
      var m = mapBase(mapEl);
      if (m) setTimeout(function () { m.invalidateSize(); mapDraw(m, lastItems); }, 80);
    });

    async function apply() {
      document.querySelectorAll("[data-purpose]").forEach(function (b) {
        b.classList.toggle("on", b.getAttribute("data-purpose") === state.purpose);
      });
      var q = [];
      ["area", "purpose", "type", "budget", "beds"].forEach(function (k) { if (state[k]) q.push(k + "=" + encodeURIComponent(state[k])); });
      if (state.sort && state.sort !== "new") q.push("sort=" + state.sort);
      if (window.history && window.history.replaceState) window.history.replaceState(null, "", "properties.html" + (q.length ? "?" + q.join("&") : ""));
      var res = null, usedDemo = false;
      if (API.enabled) {
        try {
          var b = budgetRange(state.budget);
          res = await API.list({ area: state.area, purpose: state.purpose, type: state.type, beds: state.beds, sort: state.sort, limit: 60, minPrice: state.purpose === "إيجار" ? 0 : b.minPrice, maxPrice: state.purpose === "إيجار" ? 0 : b.maxPrice });
        } catch (e) { console.warn(e.message); }
      }
      if (!res || !res.items.length) { res = demoFilter(); usedDemo = true; }
      if (API.enabled && !usedDemo) {
        try { PROMOTED = await API.activePromotions(); } catch (e) {}
        if ((state.sort || "new") === "new" && Object.keys(PROMOTED).length) {
          res.items.sort(function (x, y) { return (PROMOTED[y.id] ? 1 : 0) - (PROMOTED[x.id] ? 1 : 0); });
        }
      }
      if (grid) grid.innerHTML = res.items.map(cardHtml).join("");
      lastItems = res.items;
      if (mapOn && LISTMAP) mapDraw(LISTMAP, res.items);
      if (countEl) countEl.textContent = res.items.length ? (enMode() ? ("Results: " + res.total + (Number(res.total) === 1 ? " property" : " properties")) : ("النتائج: " + res.total + " وحدة")) : "";
      if (empty) {
        if (res.items.length) { empty.style.display = "none"; }
        else {
          var anyListings = DEMO.length;
          if (API.enabled) { try { anyListings = await API.count(); } catch (e) {} }
          var filtered = !!(state.area || state.purpose || state.type || state.budget || state.beds || state.furnished);
          empty.innerHTML = emptyListingsHtml(anyListings && filtered ? "filter" : "none");
          empty.style.display = "block";
        }
      }
      var note = document.getElementById("demoNote");
      if (note) note.style.display = usedDemo && !API.enabled ? "block" : "none";
    }
    await apply();
  }

  /* ---------------- detail ---------------- */
  function normArea(s) {
    return String(s || "").replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }).trim();
  }
  function areaPriceRow(p) {
    if (!window.PRICE_INDEX || !window.PRICE_INDEX.rows) return null;
    var rows = window.PRICE_INDEX.rows, a = normArea(p.area), c = normArea(p.city);
    var hit = rows.filter(function (r) { return normArea(r.area) === a; })[0];
    if (!hit && c) hit = rows.filter(function (r) { return normArea(r.gov) === c; })[0];
    return hit || null;
  }
  function areaPpmHtml(p) {
    var r = areaPriceRow(p);
    if (!r || !p.size || !p.price) return "";
    var unit = Math.round(Number(p.price) / Number(p.size));
    var diff = (unit - r.mid) / r.mid;
    var verdict, color;
    if (Math.abs(diff) <= 0.1) { verdict = enMode() ? "close to the area average" : "\u0642\u0631\u064a\u0628 \u0645\u0646 \u0645\u062a\u0648\u0633\u0637 \u0627\u0644\u0645\u0646\u0637\u0642\u0629"; color = "#1f7a4d"; }
    else if (diff > 0) { verdict = enMode() ? "above the area average" : "\u0623\u0639\u0644\u0649 \u0645\u0646 \u0645\u062a\u0648\u0633\u0637 \u0627\u0644\u0645\u0646\u0637\u0642\u0629"; color = "#a35b00"; }
    else { verdict = enMode() ? "below the area average" : "\u0623\u0642\u0644 \u0645\u0646 \u0645\u062a\u0648\u0633\u0637 \u0627\u0644\u0645\u0646\u0637\u0642\u0629"; color = "#1f7a4d"; }
    var pct = Math.round(Math.abs(diff) * 100);
    var cur = enMode() ? " EGP" : " \u062c.\u0645";
    return '<div class="note" style="margin:10px 0;font-size:12.5px;line-height:1.9">' +
      '<b>' + (enMode() ? "Price per meter in " : "\u0633\u0639\u0631 \u0627\u0644\u0645\u062a\u0631 \u0641\u064a ") + esc(tArea(p.area)) + ':</b> ' +
      money(r.mid) + cur + ' <span style="color:var(--mut)">(' + money(r.low) + ' \u2013 ' + money(r.high) + ')</span><br>' +
      (enMode() ? "This unit: " : "\u0648\u062d\u062f\u062a\u0643: ") + money(unit) + (enMode() ? " EGP per meter" : " \u062c.\u0645 \u0644\u0644\u0645\u062a\u0631") +
      ' \u00b7 <span style="color:' + color + ';font-weight:700">' + verdict + ' (' + pct + '%)</span><br>' +
      '<span style="color:var(--mut)">' + (enMode()
        ? "Based on advertised asking prices in the area (" + r.ads + " ads), not a formal valuation. "
        : "\u0645\u0628\u0646\u064a \u0639\u0644\u0649 \u0623\u0633\u0639\u0627\u0631 \u0625\u0639\u0644\u0627\u0646\u0627\u062a \u0645\u0639\u0644\u0646\u0629 \u0641\u064a \u0627\u0644\u0645\u0646\u0637\u0642\u0629 (" + r.ads + " \u0625\u0639\u0644\u0627\u0646)\u060c \u0645\u0634 \u062a\u0642\u064a\u064a\u0645 \u0631\u0633\u0645\u064a. ") +
      '<a href="estimate.html" style="color:var(--navy);font-weight:700">' + (enMode() ? "Full estimate" : "\u0627\u0644\u062a\u0642\u062f\u064a\u0631 \u0627\u0644\u062a\u0641\u0635\u064a\u0644\u064a") + '</a></span></div>';
  }

  async function initDetail() {
    var id = new URLSearchParams(window.location.search).get("id");
    var root = document.getElementById("detailRoot");
    if (!root) return;
    var p = null;
    if (API.enabled && id) { try { p = await API.getById(id); } catch (e) { console.warn(e.message); } }
    if (!p) p = DEMO.filter(function (x) { return x.id === id; })[0];
    if (!p) {
      root.innerHTML = '<div class="empty" style="margin:30px 0"><h2>الوحدة غير موجودة</h2><p style="margin:10px 0 18px">يمكن الإعلان اتحذف أو الرابط قديم.</p><a class="btn p" href="properties.html">كل الوحدات</a></div>';
      return;
    }
    document.title = p.title + " | " + (S.brand || "عقارات");
    byId[p.id] = p;
    var gallery = (p.images && p.images.length ? p.images : (p.gallery && p.gallery.length ? p.gallery : [imgOf(p)]));
    var facts = [];
    var enL = enMode();
    if (p.beds) facts.push(p.beds + (enL ? (Number(p.beds) > 1 ? " bedrooms" : " bedroom") : " غرف نوم"));
    if (p.baths) facts.push(p.baths + (enL ? " bathrooms" : " حمام"));
    if (p.size) facts.push(p.size + (enL ? " m²" : " م²"));
    facts.push(p.type);
    var me = null;
    try { me = await API.Auth.current(); } catch (e) {}
    var contact = null;
    if (API.enabled && me && p.user_id) { try { contact = await API.getContact(p.id); } catch (e) {} }
    var chatHtml = me
      ? '<button class="btn p" id="chatStart">شات مع صاحب الإعلان</button>'
      : '<a class="btn p" href="login.html?next=' + encodeURIComponent("property.html?id=" + p.id) + '">سجل دخول عشان تتكلم مع صاحب الإعلان</a>';
    var contactHtml = "";
    if (contact && contact.contact_phone) {
      var rawPhone = String(contact.contact_phone);
      var waNum = rawPhone.replace(/[^0-9]/g, "");
      if (waNum.indexOf("00") === 0) waNum = waNum.slice(2);
      else if (waNum.charAt(0) === "0") waNum = "20" + waNum.slice(1);
      contactHtml = '<div style="display:flex;gap:8px;margin-top:8px">' +
        '<a class="btn o sm" style="flex:1" href="tel:' + esc(rawPhone.replace(/[^0-9+]/g, "")) + '">📞 اتصل: ' + esc(rawPhone) + '</a>' +
        '<a class="btn p sm" style="flex:1" target="_blank" rel="noopener" href="https://wa.me/' + esc(waNum) + '?text=' + encodeURIComponent("السلام عليكم، بكلمك بخصوص " + p.title + " على " + (S.brand || "الموقع")) + '">واتساب صاحب الوحدة</a>' +
      '</div>';
    }
    var kv = [];
    if (p.size) kv.push(["المساحة", p.size + (enMode() ? " m²" : " م²")]);
    if (p.delivery) kv.push(["التسليم", p.delivery]);
    if (p.finishing) kv.push(["التشطيب", p.finishing]);
    if (p.price_unit) kv.push(["نوع السعر", p.price_unit]);
    if (p.floor) kv.push(["الطابق", p.floor]);
    kv.push(["الفرش", p.furnished ? "مفروشة" : "فاضية"]);
    kv.push(["تاريخ الإعلان", arD(p.created_at || Date.now())]);
    root.innerHTML =
      '<div class="crumbs"><a href="index.html">الرئيسية</a> / <a href="properties.html">الوحدات</a> / ' + esc(tArea(p.type)) + (enMode() ? ' in ' : ' في ') + esc(tArea(p.area)) + '</div>' +
      '<div class="detail"><div>' +
        '<div class="gallery"><div class="main"><img id="mainImg" src="' + esc(gallery[0]) + '" alt="' + esc(p.title) + '"></div>' +
        (gallery.length > 1 ? '<div class="thumbs">' + gallery.map(function (g, i) {
          return '<button class="' + (i === 0 ? "on" : "") + '" data-src="' + esc(g) + '"><img src="' + esc(g) + '" alt="صورة ' + (i + 1) + '"></button>';
        }).join("") + '</div>' : '') + '</div>' +
        '<div class="prose"><h2>عن الوحدة</h2><p>' + (p.description ? esc(p.description).replace(/\n/g, "<br>") : "لم يكتب صاحب الإعلان وصفًا للوحدة.") + '</p>' +
        '<div class="info">بيانات الإعلان مكتوبة من صاحب الوحدة. راجع المستندات والمساحة بنفسك قبل أي دفعة، ومتسلمش أي مبلغ قبل معاينة الوحدة والتعاقد الكتابي.</div></div>' +
      '</div><aside class="panel">' +
        '<h1>' + esc(p.title) + '</h1>' +
        '<div style="color:var(--mut);font-size:14px">📍 ' + esc(tArea(p.area)) + (p.city ? " - " + esc(tArea(p.city)) : "") + '</div>' +
        '<div class="price">' + priceText(p) + '</div>' +
        areaPpmHtml(p) +
        (favDropped(p) ? '<div class="note" style="margin:8px 0;background:#fdecf2;border-color:#f7c6d8">السعر نزل من ' + money(favAll()[p.id].price) + ' ج.م لـ ' + money(p.price) + ' ج.م من وقت ما ضفتها للمفضلة.</div>' : '') +
        '<div class="ref">' + esc(tArea(p.purpose)) + ' · ' + esc(tArea(p.type)) + (p.verified ? ' · <span style="color:#1f7a4d;font-weight:700">موثّق ✓</span>' : '') + ' <span id="viewCount" style="color:var(--mut)"></span></div>' +
        '<div id="sellerSeen" style="font-size:13px;color:var(--mut);margin-top:2px"></div>' +
        '<div class="facts">' + facts.map(function (f) { return "<span>" + esc(f) + "</span>"; }).join("") + '</div>' +
        '<div class="kv">' + kv.map(function (x) { return '<div><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span></div>'; }).join("") + '</div>' +
        chatHtml + contactHtml +
        (me && p.user_id && me.user.id !== p.user_id ? '<button class="btn o" id="offerBtn">قدّم عرض سعر</button><div id="offerBox"></div>' : '') +
        '<div style="display:flex;gap:8px;margin-top:8px">' +
          '<button class="btn o sm" id="shareBtn" style="flex:1">شارك الوحدة</button>' +
          '<button class="btn o sm" id="copyBtn" style="flex:1">انسخ اللينك</button>' +
        '</div>' +
        '<a class="btn o sm" href="card.html?id=' + encodeURIComponent(p.id) + '" style="margin-top:8px;display:block;text-align:center">🖨️ كارت الوحدة PDF</a>' +
        '<div style="display:flex;gap:8px;margin-top:8px">' +
          '<button class="btn o sm" type="button" data-fav-label="1" data-fav="' + esc(p.id) + '" style="flex:1">' + (favHas(p.id) ? "♥ في المفضلة" : "♡ أضف للمفضلة") + '</button>' +
          '<button class="btn o sm" type="button" data-cmp-label="1" data-cmp="' + esc(p.id) + '" style="flex:1">' + (cmpHas(p.id) ? "✓ في المقارنة" : "⇄ ضيف للمقارنة") + '</button>' +
        '</div>' +
        '<div class="hint">الكلام كله بينك وبين صاحب الوحدة بيمشي على الموقع. أرقام التواصل بتتفتح للطرفين بعد دفع عمولة الموقع (١٪) على الصفقة.</div></aside></div>' +
      '<section style="padding-top:34px"><div class="sec-head"><div><h2>وحدات تانية</h2><p class="sub">إعلانات قريبة من نفس المنطقة</p></div><a class="btn o sm" href="properties.html?area=' + encodeURIComponent(p.area) + '">' + (enMode() ? 'All properties in ' : 'كل وحدات ') + esc(tArea(p.area)) + '</a></div><div class="grid g3" id="similar"></div></section>';
    var mainImg = document.getElementById("mainImg");
    if (API.enabled && p.id && /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(p.id)) {
      API.trackView(p.id).then(function (n) {
        var el = document.getElementById("viewCount");
        if (el && n) el.textContent = "· 👁 " + n + " مشاهدة";
      });
    }
    if (API.enabled && p.user_id) {
      API.sellerRating(p.user_id).then(function (r) {
        var el = document.getElementById("sellerSeen");
        if (el && r && r.count) {
          var sp = document.createElement("span");
          sp.style.cssText = "display:inline-block;margin-inline-start:8px;color:#a35b00;font-weight:700";
          sp.textContent = "★ " + arNum(r.avg, 1) + " (" + arNum(r.count) + " تقييم)";
          el.parentNode.insertBefore(sp, el.nextSibling);
        }
      }).catch(function () {});
      API.sellerPublic(p.user_id).then(function (sp) {
        var el = document.getElementById("sellerSeen");
        if (el && sp && sp.last_seen_at) el.textContent = "صاحب الإعلان ظهر على الموقع " + agoText(sp.last_seen_at);
      });
    }
    if (p.verified) {
      var h1 = root.querySelector("h1");
      if (h1) {
        var vb = document.createElement("span");
        vb.className = "bdg";
        vb.style.cssText = "background:#1f7a4d;color:#fff;margin-inline-start:8px;vertical-align:middle;font-size:12px";
        vb.textContent = "✓ موثّقة الملكية";
        h1.appendChild(vb);
      }
    }
    if (window.L && window.GEO) {
      var mapCard = document.createElement("div");
      mapCard.className = "card";
      mapCard.style.marginTop = "16px";
      mapCard.innerHTML = '<h3 style="margin-bottom:8px">الموقع على الخريطة</h3><div id="detailMap" style="height:260px;border-radius:12px;overflow:hidden"></div><div style="font-size:12.5px;color:var(--mut);margin-top:6px">الموقع تقريبي على مستوى المنطقة، مش عنوان الوحدة بالظبط.</div>';
      var hostEl = document.getElementById("detailRoot");
      if (hostEl) {
        hostEl.appendChild(mapCard);
        var dc = GEO.coordsFor(p.area, p.city, p.id);
        var dm = L.map("detailMap", { scrollWheelZoom: false }).setView(dc, 13);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "خريطة © OpenStreetMap" }).addTo(dm);
        L.marker(dc).addTo(dm);
      }
    }
    root.querySelectorAll(".thumbs button").forEach(function (b) {
      b.addEventListener("click", function () {
        mainImg.src = b.getAttribute("data-src");
        root.querySelectorAll(".thumbs button").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
      });
    });
    var offerBtn = document.getElementById("offerBtn");
    if (offerBtn) offerBtn.addEventListener("click", function () {
      var box = document.getElementById("offerBox");
      if (box.innerHTML) { box.innerHTML = ""; return; }
      box.innerHTML = '<div class="card" style="padding:14px;margin-top:8px">' +
        '<div class="field" style="margin-bottom:8px"><label>عرضك (ج.م)</label><input id="offerAmount" type="number" min="1" placeholder="' + esc(String(p.price || "")) + '"></div>' +
        '<div class="field" style="margin-bottom:8px"><label>رسالة (اختياري)</label><input id="offerMsg" maxlength="400"></div>' +
        '<button class="btn p sm" id="offerSend" style="width:100%">ابعت العرض</button>' +
        '<div id="offerStatus" style="font-size:13px;margin-top:6px"></div></div>';
      document.getElementById("offerSend").addEventListener("click", async function () {
        var amt = Number(document.getElementById("offerAmount").value);
        var msg = document.getElementById("offerMsg").value.trim();
        var st = document.getElementById("offerStatus");
        if (!amt || amt <= 0) { st.textContent = "اكتب مبلغ العرض."; return; }
        this.disabled = true; st.textContent = "بنبعت…";
        try {
          await API.createOffer(p.id, p.user_id, amt, msg);
          st.textContent = "وصل عرضك لصاحب الوحدة. لو قبل، هتتفتح فاتورة عمولة الموقع وتتسجل الصفقة.";
        } catch (e) {
          st.textContent = String(e.message).indexOf("contact_blocked") > -1 ? "شيل أي رقم أو لينك من الرسالة." : ("تعذر الإرسال: " + e.message);
          this.disabled = false;
        }
      });
    });
    var shareBtn = document.getElementById("shareBtn");
    if (shareBtn) shareBtn.addEventListener("click", async function () {
      var url = window.location.href;
      var data = { title: p.title, text: p.title + " - " + priceText(p), url: url };
      if (navigator.share) { try { await navigator.share(data); } catch (e) {} }
      else { try { await navigator.clipboard.writeText(url); shareBtn.textContent = "اتنسخ ✓"; } catch (e) { prompt("انسخ اللينك:", url); } }
    });
    var copyBtn = document.getElementById("copyBtn");
    if (copyBtn) copyBtn.addEventListener("click", async function () {
      var url = window.location.href;
      try { await navigator.clipboard.writeText(url); copyBtn.textContent = "اتنسخ ✓"; }
      catch (e) { prompt("انسخ اللينك:", url); }
    });
    var chatBtn = document.getElementById("chatStart");
    if (chatBtn) chatBtn.addEventListener("click", async function () {
      chatBtn.disabled = true; chatBtn.textContent = "بنفتح المحادثة…";
      try {
        var cv = await API.startConversation(p.id, p.user_id);
        window.location.href = "messages.html?c=" + encodeURIComponent(cv.id);
      } catch (e) { toast("تعذر فتح المحادثة: " + e.message); chatBtn.disabled = false; chatBtn.textContent = "شات مع صاحب الإعلان"; }
    });
    var sim = [];
    if (API.enabled) {
      try { var r = await API.list({ area: p.area, limit: 4 }); sim = r.items.filter(function (x) { return x.id !== p.id; }); } catch (e) {}
    }
    if (!sim.length) sim = DEMO.filter(function (x) { return x.id !== p.id; }).slice(0, 3);
    renderInto(document.getElementById("similar"), sim.slice(0, 3));
  }

  /* ---------------- add listing ---------------- */
  async function initAdd() {
    var form = document.getElementById("listingForm");
    if (!form) return;
    var s = await API.Auth.current();
    var gate = document.getElementById("authGate");
    if (!s) {
      if (gate) gate.style.display = "block";
      if (form) form.style.display = "none";
      return;
    }
    var me = document.getElementById("meEmail");
    if (me) me.textContent = s.user.email || "";
    var fileInput = document.getElementById("images");
    var previews = document.getElementById("previews");
    var files = [];
    if (fileInput) fileInput.addEventListener("change", function () {
      files = Array.prototype.slice.call(fileInput.files || []).slice(0, 6);
      if (previews) {
        previews.innerHTML = files.map(function (f, i) {
          return '<div class="thumb"><img src="' + URL.createObjectURL(f) + '" alt="صورة ' + (i + 1) + '"></div>';
        }).join("");
      }
    });
    var statusEl = document.getElementById("formStatus");
    var submitBtn = document.getElementById("submitBtn");
    function setStatus(msg, isErr) {
      if (!statusEl) return;
      statusEl.style.display = msg ? "block" : "none";
      statusEl.textContent = msg || "";
      statusEl.className = isErr ? "note" : "info";
    }
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      var f = form;
      var val = function (n) { var el = f.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ""; };
      var title = val("title"), area = val("area"), price = val("price"), type = val("type");
      if (title.length < 5 || area.length < 2 || !type || !price || Number(price) <= 0) {
        setStatus("لازم تكتب عنوان واضح، المنطقة، النوع، والسعر.", true); return;
      }
      submitBtn.disabled = true;
      try {
        var urls = [];
        for (var i = 0; i < files.length; i++) {
          setStatus("بنرفع الصور… (" + (i + 1) + " من " + files.length + ")", false);
          urls.push(await API.uploadImage(files[i]));
        }
        setStatus("بنحفظ الإعلان…", false);
        var payload = {
          title: title, purpose: val("purpose") || "بيع", type: type, area: area, city: val("city"),
          price: Number(price), price_unit: val("price_unit"), beds: Number(val("beds") || 0),
          baths: Number(val("baths") || 0), size: Number(val("size") || 0),
          floor: val("floor") || null, furnished: val("furnished") === "1",
          finishing: val("finishing"), delivery: val("delivery"),
          contact_name: val("contact_name"), contact_phone: val("contact_phone"),
          description: val("description"), images: urls, status: "published"
        };
        var row = await API.create(payload);
        form.style.display = "none";
        var done = document.getElementById("doneBox");
        if (done) {
          done.style.display = "block";
          done.innerHTML = '<h3>وصلنا إعلانك ✅</h3><p style="margin:8px 0 14px">إعلانك دلوقتي <b>قيد المراجعة</b>. بعد ما تتم الموافقة عليه هيظهر لكل الزوار في البحث باسم المنطقة، وهتشوف حالته في صفحة «وحداتي».</p>' +
            '<a class="btn p" href="property.html?id=' + encodeURIComponent(row.id) + '">شوف إعلانك</a> ' +
            '<a class="btn o" href="my-listings.html">وحداتي</a>';
        }
      } catch (err) {
        if (String(err.message).indexOf("contact_blocked") > -1) {
          setStatus("شيل أي رقم تليفون أو إيميل أو لينك من العنوان أو الوصف. التواصل بيتم جوه الموقع بعد ما الصفقة تتسجل.", true);
        } else {
          setStatus("حصلت مشكلة: " + err.message, true);
        }
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  /* ---------------- my listings + deals ---------------- */
  function dealRow(d, rate) {
    var st = d.status === "paid" ? '<span class="bdg" style="background:#1f7a4d">مدفوع</span>'
      : d.status === "waived" ? '<span class="bdg" style="background:#6b7280">معفي</span>'
      : '<span class="bdg gold">غير مدفوع</span>';
    return '<tr>' +
      '<td>' + arD(d.created_at) + '</td>' +
      '<td>' + esc(d.listing_title || "—") + '</td>' +
      '<td>' + money(d.sale_price) + ' ج.م</td>' +
      '<td>' + d.commission_rate + '%</td>' +
      '<td><b>' + money(d.commission_amount) + ' ج.م</b></td>' +
      '<td>' + st + '</td>' +
      '<td>' + (d.status === "unpaid" ? '<button class="btn o sm" data-pay="' + esc(d.id) + '">علّم كمدفوع</button>' : '<span style="color:var(--mut);font-size:13px">تم</span>') + '</td>' +
    '</tr>';
  }
  async function initMine() {
    var box = document.getElementById("mineList");
    if (!box) return;
    var s = await API.Auth.current();
    if (!s) {
      box.innerHTML = '<div class="empty">لازم تدخل الأول.<br><a class="btn p" style="margin-top:12px" href="login.html?next=my-listings.html">دخول / تسجيل</a></div>';
      return;
    }
    var me = document.getElementById("meEmail");
    if (me) me.textContent = s.user.email || "";
    var rate = 1, myRate = { avg: 0, count: 0 };
    var items = [], deals = [], views = {}, offs = [], vws = [], stats = {};
    try { items = await API.mine(); } catch (e) { box.innerHTML = '<div class="empty">تعذر تحميل إعلاناتك: ' + esc(e.message) + '</div>'; return; }
    if (items.length) {
      box.innerHTML = '<h3 style="margin:6px 0 12px;color:var(--navy)">إعلاناتي (' + items.length + ')</h3>' +
        '<div class="grid g3">' + items.map(function (p) { return cardHtml(p); }).join("") + '</div>' +
        '<div style="color:var(--mut);font-size:13px;margin:14px 0">بنحمّل الملخصات والصفقات…</div>';
    }
    var vIds = items.map(function (p) { return p.id; }).filter(function (i) { return /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(i); });
    await Promise.all([
      API.getCommissionRate().then(function (r) { rate = r; }).catch(function () {}),
      API.myDeals().then(function (d) { deals = d || []; }).catch(function (e) { console.warn(e.message); }),
      API.viewCounts(vIds).then(function (v) { views = v || {}; }).catch(function () {}),
      API.myOffersAsSeller().then(function (o) { offs = o || []; }).catch(function (e) { console.warn(e.message); }),
      API.myViewings().then(function (v) { vws = v || []; }).catch(function (e) { console.warn(e.message); }),
      API.sellerRating(s.user.id).then(function (r) { myRate = r; }).catch(function () {}),
      API.sellerStats().then(function (st) { stats = st || {}; }).catch(function (e) { console.warn(e.message); })
    ]);

    var totalSales = deals.reduce(function (a, d) { return a + Number(d.sale_price || 0); }, 0);
    var totalComm = deals.reduce(function (a, d) { return a + Number(d.commission_amount || 0); }, 0);
    var paidComm = deals.filter(function (d) { return d.status === "paid"; }).reduce(function (a, d) { return a + Number(d.commission_amount || 0); }, 0);
    var dueComm = Math.max(0, totalComm - paidComm);

    var summary =
      '<div class="grid g4" style="margin-bottom:18px">' +
        '<div class="card" style="text-align:center"><div class="price" style="font-size:20px">' + money(totalSales) + '</div><div style="font-size:13px;color:var(--mut)">إجمالي المبيعات المسجلة (ج.م)</div></div>' +
        '<div class="card" style="text-align:center"><div class="price" style="font-size:20px">' + money(totalComm) + '</div><div style="font-size:13px;color:var(--mut)">إجمالي نسبة الموقع (ج.م)</div></div>' +
        '<div class="card" style="text-align:center"><div class="price" style="font-size:20px;color:#1f7a4d">' + money(paidComm) + '</div><div style="font-size:13px;color:var(--mut)">مدفوع</div></div>' +
        '<div class="card" style="text-align:center"><div class="price" style="font-size:20px;color:#a35b00">' + money(dueComm) + '</div><div style="font-size:13px;color:var(--mut)">متبقي مستحق</div></div>' +
      '</div>' +
      (myRate.count ? '<div class="note" style="margin-bottom:18px">تقييم المشترين ليك: <b style="color:#a35b00">★ ' + arNum(myRate.avg, 1) + '</b> من ' + arNum(myRate.count) + ' تقييم.</div>' : '') +
      '<div class="note" style="margin-bottom:18px">نسبة الموقع الحالية: <b>' + rate + '%</b> من سعر البيع. بتتسجل على كل صفقة بسعر وقت التسجيل، وتقدر تعدّلها لكل صفقة لو اتفقت على غير كده.</div>';

    var dealsHtml = '<div class="card" style="margin-bottom:22px"><h3 style="margin-bottom:10px">تقرير الصفقات</h3>' +
      (deals.length ? '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>التاريخ</th><th>الوحدة</th><th>سعر البيع</th><th>النسبة</th><th>المستحق</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        deals.map(function (d) { return dealRow(d, rate); }).join("") + '</tbody></table></div>'
        : '<p style="color:var(--mut)">مفيش صفقات مسجلة. لما تبيع وحدة، اضغط «تم البيع» على الإعلان وسجّل السعر، والنسبة هتتحسب وتظهر هنا.</p>') +
      '</div>';

    var listHtml = '<h3 style="margin:6px 0 12px;color:var(--navy)">إعلاناتي (' + items.length + ')</h3>';
    if (!items.length) {
      listHtml += '<div class="empty">مفيش إعلانات لسه.<br><a class="btn p" style="margin-top:12px" href="add-listing.html">أضف وحدتك الأولى</a></div>';
    } else {
      listHtml += '<div class="grid g3">' + items.map(function (p) {
        var stBadge = p.status === "published" ? '<span class="bdg" style="background:#1f7a4d">منشور</span>'
          : p.status === "rejected" ? '<span class="bdg" style="background:#b42318">مرفوض</span>'
          : p.status === "hidden" ? '<span class="bdg" style="background:#6b7280">موقوف</span>'
          : '<span class="bdg gold">قيد المراجعة</span>';
        var rej = p.status === "rejected" && p.rejection_reason ? '<div class="note" style="margin:0;font-size:13px">سبب الرفض: ' + esc(p.rejection_reason) + '</div>' : '';
        var daysLeft = p.expires_at ? Math.ceil((new Date(p.expires_at) - Date.now()) / 86400000) : null;
        var expiry = p.status === "published" && daysLeft !== null
          ? (daysLeft > 0
              ? '<div style="font-size:13px;color:var(--mut)">متبقي على انتهاء الإعلان: <b>' + daysLeft + ' يوم</b></div>'
              : '<div class="note" style="margin:0;font-size:13px">الإعلان انتهت مدته ومش ظاهر للزوار. <a href="#" data-renew="' + esc(p.id) + '" style="color:var(--navy);font-weight:700">جدّده ٣٠ يوم</a></div>')
          : '';
        var vs = views[p.id];
        var st2 = stats[p.id] || { views: 0, contacts: 0 };
        var statsHtml = '<div style="font-size:13px;color:var(--mut)">👁 <b>' + arNum(st2.views || (vs ? vs.views : 0)) + '</b> مشاهدة · 💬 <b>' + arNum(st2.contacts) + '</b> تواصل' + (vs && vs.last ? ' · آخر مشاهدة ' + agoText(vs.last) : '') + '</div>';
        return '<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:6px;flex-wrap:wrap">' + stBadge + '</div>' + cardHtml(p) + statsHtml + rej +
          expiry + '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn g sm" style="flex:1" data-sold="' + esc(p.id) + '" data-title="' + esc(p.title) + '" data-price="' + esc(p.price) + '">تم البيع</button>' +
          (p.status === "published" ? '<button class="btn o sm" data-promote="' + esc(p.id) + '" data-title="' + esc(p.title) + '">روّج إعلانك ★</button>' : '') +
          (p.status === "published" ? '<button class="btn o sm" data-avail="' + esc(p.id) + '">مواعيد المعاينة</button>' : '') +
          (p.status === "published" ? '<button class="btn o sm" data-doc="' + esc(p.id) + '">📄 وثّق الملكية</button>' : '') +
          '<button class="btn o sm" data-edit="' + esc(p.id) + '">تعديل السعر</button>' +
          '<button class="btn o sm" data-del="' + esc(p.id) + '">حذف</button></div>' +
          '<div class="saleForm" id="sf-' + esc(p.id) + '" style="display:none"></div>' +
          '<div class="editForm" id="ef-' + esc(p.id) + '" style="display:none"></div>' +
          '<div class="promoForm" id="pf-' + esc(p.id) + '" style="display:none"></div>' +
          '<div class="availForm" id="av-' + esc(p.id) + '" style="display:none"></div>' +
          '<div class="docForm" id="dc-' + esc(p.id) + '" style="display:none"></div></div>';
      }).join("") + '</div>';
    }
    var offersHtml = "";
    try {
      var pend = offs.filter(function (o) { return o.status === "pending"; });
      if (pend.length) {
        offersHtml = '<div class="card" style="margin-bottom:22px"><h3 style="margin-bottom:10px">عروض أسعار وصلتك (' + pend.length + ')</h3>' +
          pend.map(function (o) {
            return '<div style="border-bottom:1px solid var(--line);padding:10px 0">' +
              '<b>' + esc((o.listing && o.listing.title) || "وحدة") + '</b>' +
              '<div style="font-size:14px;margin-top:2px">العرض: <b style="color:var(--navy)">' + money(o.amount) + ' ج.م</b></div>' +
              (o.message ? '<div style="font-size:13px;color:var(--mut)">' + esc(o.message) + '</div>' : '') +
              '<div style="display:flex;gap:6px;margin-top:6px">' +
                '<button class="btn g sm" data-acc="' + o.id + '">اقبل العرض</button>' +
                '<button class="btn o sm" data-rej="' + o.id + '">رفض</button></div></div>';
          }).join("") + '</div>';
      }
    } catch (e) { console.warn(e.message); }
    var viewingsHtml = "";
    try {
      var mineV = (vws || []).filter(function (v) { return v.seller_id === s.user.id && (v.status === "requested" || v.status === "confirmed"); });
      if (mineV.length) {
        viewingsHtml = '<div class="card" style="margin-bottom:22px"><h3 style="margin-bottom:10px">طلبات معاينة (' + mineV.length + ')</h3>' +
          mineV.map(function (v) {
            return '<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0;flex-wrap:wrap">' +
              '<div><b>' + esc((v.listing && v.listing.title) || "وحدة") + '</b><div style="font-size:13px;color:var(--mut)">' +
              arDT(v.starts_at) +
              ' · ' + (v.status === "confirmed" ? "مؤكد" : "مستني تأكيدك") + '</div></div>' +
              '<div style="display:flex;gap:6px">' +
                (v.status === "requested" ? '<button class="btn g sm" data-vok="' + v.id + '">تأكيد</button>' : '') +
                '<button class="btn o sm" data-vno="' + v.id + '">إلغاء</button>' +
              '</div></div>';
          }).join("") + '</div>';
      }
    } catch (e) {}
    box.innerHTML = summary + offersHtml + viewingsHtml + dealsHtml + listHtml;

    box.querySelectorAll("[data-pay]").forEach(function (b) {
      b.addEventListener("click", async function () {
        b.disabled = true;
        try { await API.updateDeal(b.getAttribute("data-pay"), { status: "paid" }); initMine(); }
        catch (e) { toast("تعذر التحديث: " + e.message); b.disabled = false; }
      });
    });
    box.querySelectorAll("[data-acc]").forEach(function (b) {
      b.addEventListener("click", async function () {
        if (b.getAttribute("data-armed") !== "1") {
          b.setAttribute("data-armed", "1");
          b.textContent = "متأكد؟ اضغط تاني";
          b.classList.add("g");
          return;
        }
        b.disabled = true; b.textContent = "بنقبل…";
        try {
          var d = await API.acceptOffer(b.getAttribute("data-acc"));
          if (d && d.id) window.location.href = "invoice.html?id=" + encodeURIComponent(d.id);
          else initMine();
        } catch (e) { toast("تعذر قبول العرض: " + e.message); b.disabled = false; b.textContent = "اقبل العرض"; }
      });
    });
    box.querySelectorAll("[data-rej]").forEach(function (b) {
      b.addEventListener("click", async function () {
        b.disabled = true;
        try { await API.rejectOffer(b.getAttribute("data-rej")); initMine(); }
        catch (e) { toast("تعذر الرفض: " + e.message); b.disabled = false; }
      });
    });
    box.querySelectorAll("[data-renew]").forEach(function (b) {
      b.addEventListener("click", async function (e) {
        e.preventDefault();
        b.textContent = "بنجدد…";
        try { await API.renewListing(b.getAttribute("data-renew")); initMine(); }
        catch (err) { toast("تعذر التجديد: " + err.message); }
      });
    });
    box.querySelectorAll("[data-del]").forEach(function (b) {
      var t = null;
      function disarm() {
        if (t) { clearTimeout(t); t = null; }
        b.removeAttribute("data-armed");
        b.textContent = "حذف";
      }
      b.addEventListener("click", async function () {
        if (b.getAttribute("data-armed") !== "1") {
          b.setAttribute("data-armed", "1");
          b.textContent = "متأكد؟ اضغط تاني";
          toast("اضغط الزرار تاني عشان الحذف يتم");
          t = setTimeout(disarm, 6000);
          return;
        }
        if (t) { clearTimeout(t); t = null; }
        b.disabled = true; b.textContent = "بنحذف…";
        try { await API.remove(b.getAttribute("data-del")); initMine(); }
        catch (e) { toast("تعذر الحذف: " + e.message); b.disabled = false; disarm(); }
      });
    });
    box.querySelectorAll("[data-edit]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-edit");
        var holder = document.getElementById("ef-" + id);
        if (!holder) return;
        if (holder.style.display === "block") { holder.style.display = "none"; return; }
        var cur = byId[id] ? byId[id].price : "";
        holder.style.display = "block";
        holder.innerHTML =
          '<div class="card" style="padding:14px">' +
            '<div class="field" style="margin-bottom:10px"><label>سعر الوحدة (ج.م)</label><input class="newPrice" type="number" min="1" inputmode="numeric" value="' + esc(cur) + '"></div>' +
            '<button class="btn p sm" style="width:100%" data-saveprice="' + esc(id) + '">حفظ السعر</button></div>';
        holder.querySelector("[data-saveprice]").addEventListener("click", async function () {
          var v = Number(holder.querySelector(".newPrice").value);
          if (!v || v <= 0) { toast("اكتب سعر صحيح."); return; }
          this.disabled = true; this.textContent = "بنحفظ…";
          try { await API.updateListing(id, { price: v }); initMine(); }
          catch (e) { toast("تعذر الحفظ: " + e.message); this.disabled = false; this.textContent = "حفظ السعر"; }
        });
      });
    });
    box.querySelectorAll("[data-sold]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-sold");
        var holder = document.getElementById("sf-" + id);
        if (!holder) return;
        if (holder.style.display === "block") { holder.style.display = "none"; return; }
        holder.style.display = "block";
        holder.innerHTML =
          '<div class="card" style="padding:14px">' +
            '<div class="field" style="margin-bottom:8px"><label>سعر البيع النهائي (ج.م)</label><input class="salePrice" type="number" min="1" value="' + esc(b.getAttribute("data-price")) + '"></div>' +
            '<div class="field" style="margin-bottom:8px"><label>نسبة الموقع %</label><input class="saleRate" type="number" min="0" max="20" step="0.1" value="' + rate + '"></div>' +
            '<div class="field" style="margin-bottom:8px"><label>اسم المشتري (اختياري)</label><input class="saleBuyer" type="text"></div>' +
            '<div class="field" style="margin-bottom:10px"><label>رقم المشتري (اختياري)</label><input class="salePhone" type="tel"></div>' +
            '<button class="btn p sm" style="width:100%" data-save="' + esc(id) + '" data-ltitle="' + esc(b.getAttribute("data-title")) + '">سجّل الصفقة</button>' +
          '</div>';
        holder.querySelector("[data-save]").addEventListener("click", async function () {
          var price = Number(holder.querySelector(".salePrice").value);
          var r = Number(holder.querySelector(".saleRate").value);
          if (!price || price <= 0) { toast("اكتب سعر البيع."); return; }
          this.disabled = true; this.textContent = "بنحفظ…";
          try {
            await API.createDeal({
              seller_id: s.user.id, listing_id: id, listing_title: this.getAttribute("data-ltitle"),
              sale_price: price, commission_rate: r,
              buyer_name: holder.querySelector(".saleBuyer").value.trim(),
              buyer_phone: holder.querySelector(".salePhone").value.trim(), status: "unpaid"
            });
            initMine();
          } catch (e) { toast("تعذر تسجيل الصفقة: " + e.message); this.disabled = false; this.textContent = "سجّل الصفقة"; }
        });
      });
    });
    box.querySelectorAll("[data-doc]").forEach(function (b) {
      b.addEventListener("click", async function () {
        var id = b.getAttribute("data-doc");
        var holder = document.getElementById("dc-" + id);
        if (!holder) return;
        if (holder.style.display === "block") { holder.style.display = "none"; return; }
        holder.style.display = "block";
        holder.innerHTML = '<div class="card" style="padding:14px"><div style="color:var(--mut);font-size:13px">بنحمّل…</div></div>';
        var mine = [];
        try { mine = await API.myOwnershipDocs(); } catch (e) {}
        var row = (mine || []).filter(function (x) { return x.listing_id === id; })[0];
        var statusLine = row
          ? '<div class="note" style="margin:0 0 10px;font-size:13px">' +
            (row.status === "approved" ? "تم توثيق ملكية الوحدة ✓"
              : row.status === "rejected" ? ("التوثيق اترفض" + (row.review_note ? ": " + esc(row.review_note) : ""))
              : "المستند قيد مراجعة الإدارة") + '</div>'
          : "";
        holder.innerHTML = '<div class="card" style="padding:14px">' +
          '<h4 style="margin:0 0 8px;color:var(--navy)">توثيق ملكية الوحدة</h4>' +
          '<div style="font-size:13px;color:var(--mut);margin-bottom:10px">ارفع صورة العقد أو مستند الملكية. المستند بيشوفه الأدمن بس، ومش بيظهر لأي زائر ولا بيتبعت لحد.</div>' +
          statusLine +
          '<input type="file" id="docFile-' + id + '" accept="image/*" style="display:none">' +
          '<button class="btn p sm" data-docpick="' + id + '">اختار صورة المستند</button>' +
          '<span id="docMsg-' + id + '" style="margin-inline-start:10px;font-size:13px"></span></div>';
        holder.querySelector("[data-docpick]").addEventListener("click", function () {
          document.getElementById("docFile-" + id).click();
        });
        document.getElementById("docFile-" + id).addEventListener("change", async function () {
          var f = this.files && this.files[0];
          if (!f) return;
          var msg = document.getElementById("docMsg-" + id);
          msg.textContent = "بنرفع المستند…";
          try {
            var path = await API.uploadOwnershipDoc(f, id);
            await API.submitOwnershipDoc(id, path, null);
            msg.textContent = "وصل، والإدارة هتراجعه.";
            toast("تم إرسال المستند للمراجعة");
          } catch (e) {
            msg.textContent = "تعذر الرفع: " + e.message;
          }
        });
      });
    });
    box.querySelectorAll("[data-vok]").forEach(function (b) {
      b.addEventListener("click", async function () {
        b.disabled = true;
        try { await API.setViewingStatus(b.getAttribute("data-vok"), "confirmed"); initMine(); }
        catch (e) { b.disabled = false; toast("تعذر التأكيد: " + e.message); }
      });
    });
    box.querySelectorAll("[data-vno]").forEach(function (b) {
      b.addEventListener("click", async function () {
        b.disabled = true;
        try { await API.setViewingStatus(b.getAttribute("data-vno"), "cancelled"); initMine(); }
        catch (e) { b.disabled = false; toast("تعذر الإلغاء: " + e.message); }
      });
    });
    box.querySelectorAll("[data-avail]").forEach(function (b) {
      b.addEventListener("click", async function () {
        var id = b.getAttribute("data-avail");
        var holder = document.getElementById("av-" + id);
        if (!holder) return;
        if (holder.style.display === "block") { holder.style.display = "none"; return; }
        holder.style.display = "block";
        var av = [];
        try { av = await API.availability(id); } catch (e) {}
        var days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
        var have = {};
        av.forEach(function (x) { have[x.weekday] = 1; });
        var from = av.length ? String(av[0].from_time).slice(0, 5) : "10:00";
        var to = av.length ? String(av[0].to_time).slice(0, 5) : "18:00";
        holder.innerHTML = '<div class="card" style="padding:14px"><h4 style="margin:0 0 8px;color:var(--navy)">مواعيد المعاينة</h4>' +
          '<div style="font-size:13px;color:var(--mut);margin-bottom:8px">حدد الأيام والساعات اللي تقدر تستقبل فيها معاينات، والمشتري يحجز من الشات في حدودها.</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:10px">' + days.map(function (d, i) {
            return '<label style="display:flex;gap:4px;align-items:center;font-size:14px"><input type="checkbox" data-day="' + i + '"' + (have[i] ? " checked" : "") + '>' + d + '</label>';
          }).join("") + '</div>' +
          '<div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;flex-wrap:wrap"><label style="font-size:14px">من <input type="time" data-from value="' + from + '"></label><label style="font-size:14px">إلى <input type="time" data-to value="' + to + '"></label></div>' +
          '<button class="btn p sm" data-save-av="' + esc(id) + '">حفظ المواعيد</button></div>';
        holder.querySelector("[data-save-av]").addEventListener("click", async function () {
          var rows = [];
          holder.querySelectorAll("[data-day]").forEach(function (c) {
            if (!c.checked) return;
            rows.push({ listing_id: id, user_id: s.user.id, weekday: Number(c.getAttribute("data-day")), from_time: holder.querySelector("[data-from]").value, to_time: holder.querySelector("[data-to]").value });
          });
          if (!rows.length) { toast("اختار يوم واحد على الأقل."); return; }
          if (rows.some(function (r) { return !r.from_time || !r.to_time || r.from_time >= r.to_time; })) { toast("اتأكد إن وقت البداية قبل النهاية."); return; }
          this.disabled = true; this.textContent = "بنحفظ…";
          try { await API.saveAvailability(id, rows); toast("تم حفظ مواعيد المعاينة"); holder.innerHTML = '<div class="card" style="padding:14px;color:#1f7a4d;font-weight:700">تم حفظ مواعيد المعاينة.</div>'; }
          catch (e) { toast("تعذر الحفظ: " + e.message); this.disabled = false; this.textContent = "حفظ المواعيد"; }
        });
      });
    });
    box.querySelectorAll("[data-promote]").forEach(function (b) {
      b.addEventListener("click", async function () {
        var id = b.getAttribute("data-promote");
        var holder = document.getElementById("pf-" + id);
        if (!holder) return;
        if (holder.style.display === "block") { holder.style.display = "none"; return; }
        holder.style.display = "block";
        holder.innerHTML = '<div class="card" style="padding:14px;color:var(--mut);font-size:13px">بنحمّل الباقات…</div>';
        var pkgs = [], pay = {};
        try { pkgs = await API.promotionPackages(); } catch (e) { holder.innerHTML = '<div class="card" style="padding:14px">تعذر تحميل الباقات: ' + esc(e.message) + '</div>'; return; }
        try { pay = await API.getPaymentSettings(); } catch (e) {}
        if (!pkgs.length) { holder.innerHTML = '<div class="card" style="padding:14px">مفيش باقات ترويج متاحة دلوقتي.</div>'; return; }
        holder.innerHTML = '<div class="card" style="padding:14px">' +
          '<h4 style="margin:0 0 6px;color:var(--navy)">ترويج الإعلان</h4>' +
          '<div style="font-size:13px;color:var(--mut);margin-bottom:8px">الإعلان المميّز بيظهر قبل غيره في صفحة الوحدات وعليه شارة «مميّز ★».</div>' +
          pkgs.map(function (k, i) {
            var priced = k.price !== null && Number(k.price) > 0;
            return '<label style="display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)">' +
              '<input type="radio" name="pk-' + esc(id) + '" value="' + esc(k.id) + '"' + (priced ? (i === 0 ? ' checked' : '') : ' disabled') + '>' +
              '<span style="flex:1">' + esc(k.name) + '</span>' +
              '<b style="color:var(--navy)">' + (priced ? money(k.price) + ' ج.م' : 'السعر لسه متحددش') + '</b></label>';
          }).join("") +
          '<div style="margin-top:10px;font-size:13px;color:var(--mut)">الدفع تحويل على ' + esc(pay.vf_cash || "—") + ' (فودافون كاش) أو ' + esc(pay.instapay || "—") + ' (إنستاباي). حوّل المبلغ وارفع صورة التحويل، والإدارة هتأكد الترويج.</div>' +
          '<div class="field" style="margin-top:10px"><label>صورة التحويل</label><input type="file" accept="image/*" class="promoProof"></div>' +
          '<button class="btn p sm" style="width:100%" data-send-promo="' + esc(id) + '">أرسل طلب الترويج</button>' +
          '</div>';
        holder.querySelector("[data-send-promo]").addEventListener("click", async function () {
          var sel = holder.querySelector('input[name="pk-' + id + '"]:checked');
          if (!sel) { toast("اختار باقة الأول."); return; }
          var f = holder.querySelector(".promoProof").files[0];
          if (!f) { toast("ارفع صورة التحويل."); return; }
          var pkg = pkgs.filter(function (k) { return k.id === sel.value; })[0];
          this.disabled = true; this.textContent = "بنرفع الصورة…";
          try {
            var path = await API.uploadProof(f);
            await API.requestPromotion({ listing_id: id, user_id: s.user.id, package_id: pkg.id, package_name: pkg.name, days: pkg.days, amount: Number(pkg.price || 0), proof_url: path });
            holder.innerHTML = '<div class="card" style="padding:14px;color:#1f7a4d;font-weight:700">تم إرسال طلب الترويج. الإعلان هيظهر مميّز بعد ما الإدارة تتأكد من التحويل.</div>';
            toast("تم إرسال طلب الترويج");
          } catch (e) { toast("تعذر إرسال الطلب: " + e.message); this.disabled = false; this.textContent = "أرسل طلب الترويج"; }
        });
      });
    });
  }

  /* ---------------- login / signup ---------------- */
  async function initLogin() {
    var s = await API.Auth.current();
    var next = new URLSearchParams(window.location.search).get("next") || "index.html";
    if (s) { window.location.href = next; return; }
    var tabs = document.querySelectorAll("[data-tab]");
    var signupForm = document.getElementById("signupForm");
    var loginForm = document.getElementById("loginForm");
    function show(tab) {
      tabs.forEach(function (t) { t.classList.toggle("on", t.getAttribute("data-tab") === tab); });
      if (signupForm) signupForm.style.display = tab === "signup" ? "block" : "none";
      if (loginForm) loginForm.style.display = tab === "login" ? "block" : "none";
    }
    tabs.forEach(function (t) { t.addEventListener("click", function (e) { e.preventDefault(); show(t.getAttribute("data-tab")); }); });
    show(new URLSearchParams(window.location.search).get("mode") === "signup" ? "signup" : "login");
    var msg = document.getElementById("authMsg");
    function say(t, err) { if (msg) { msg.style.display = t ? "block" : "none"; msg.textContent = t || ""; msg.className = err ? "note" : "info"; } }
    if (!API.enabled) say("قاعدة البيانات لسه مش متوصلة، التسجيل هيفتح أول ما يتم توصيلها.", true);
    if (signupForm) signupForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      var email = signupForm.querySelector('[name="email"]').value.trim();
      var pass = signupForm.querySelector('[name="password"]').value;
      var name = signupForm.querySelector('[name="full_name"]').value.trim();
      if (pass.length < 6) { say("الباسورد لازم ٦ حروف أو أكتر.", true); return; }
      say("بنعمل الحساب…");
      try {
        var r = await API.Auth.signup(email, pass, name);
        if (r && r.needsConfirm) { say("بعتنالك إيميل تأكيد. افتحه وبعدها سجّل دخول.", false); return; }
        window.location.href = next;
      } catch (err) { say("تعذر إنشاء الحساب: " + err.message, true); }
    });
    if (loginForm) loginForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      var email = loginForm.querySelector('[name="email"]').value.trim();
      var pass = loginForm.querySelector('[name="password"]').value;
      say("بنسجل دخول…");
      try { await API.Auth.login(email, pass); window.location.href = next; }
      catch (err) { say("الإيميل أو الباسورد غلط، أو الحساب مش موجود.", true); }
    });
  }

  /* ---------------- messages / chat ---------------- */
  function timeShort(iso) {
    try { return new Date(iso).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo" }); } catch (e) { return ""; }
  }
  async function initMessages() {
    var wrap = document.getElementById("msgWrap");
    if (!wrap) return;
    var s = await API.Auth.current();
    if (!s) { wrap.innerHTML = '<div class="empty">لازم تسجل دخول عشان تشوف رسايلك.<br><a class="btn p" style="margin-top:12px" href="login.html?next=messages.html">دخول / تسجيل</a></div>'; return; }
    var me = s.user.id;
    var current = new URLSearchParams(window.location.search).get("c");
    var convs = [];
    try { convs = await API.myConversations(); } catch (e) { wrap.innerHTML = '<div class="empty">تعذر تحميل المحادثات: ' + esc(e.message) + '</div>'; return; }
    if (!convs.length) { wrap.innerHTML = '<div class="empty">مفيش محادثات لسه.<br><span style="font-size:13px">لما تبعت رسالة لصاحب إعلان من صفحة الوحدة، المحادثة هتظهر هنا.</span></div>'; return; }
    if (!current || !convs.filter(function (c) { return c.id === current; }).length) current = convs[0].id;
    var list = convs.map(function (c) {
      var role = c.seller_id === me ? "أنت البائع" : "أنت المشتري";
      return '<a class="conv' + (c.id === current ? " on" : "") + '" href="messages.html?c=' + encodeURIComponent(c.id) + '">' +
        '<b>' + esc((c.listing && c.listing.title) || "وحدة") + '</b>' +
        '<span>' + esc(role) + ' · ' + esc((c.listing && c.listing.area) || "") + '</span>' +
        '<span style="font-size:12px">' + timeShort(c.last_message_at) + '</span></a>';
    }).join("");
    wrap.innerHTML = '<div class="msgGrid"><div class="convList">' + list + '</div><div class="chatPane" id="chatPane"><div class="empty">بنحمّل…</div></div></div>';
    var pane = document.getElementById("chatPane");
    var conv = convs.filter(function (c) { return c.id === current; })[0];
    var contact = null;
    if (conv.listing_id) { try { contact = await API.getContact(conv.listing_id); } catch (e) {} }
    var banner = (contact && contact.contact_phone)
      ? '<div class="info" style="margin:0 0 10px">بيانات التواصل مفتوحة: <b>' + esc(contact.contact_name || "صاحب الإعلان") + '</b> · <a href="tel:' + esc(String(contact.contact_phone).replace(/\s/g, "")) + '" style="color:var(--navy);font-weight:700">' + esc(contact.contact_phone) + '</a></div>'
      : '<div class="note" style="margin:0 0 10px">أرقام التواصل مقفولة لحد ما عمولة الموقع (١٪) تتدفع على الصفقة. الكلام كله هنا على الموقع.</div>';
    pane.innerHTML = '<div class="chatHead"><b>' + esc((conv.listing && conv.listing.title) || "وحدة") + '</b>' +
      '<span style="font-size:13px;color:var(--mut)">' + esc((conv.listing && conv.listing.area) || "") + '</span></div>' +
      banner +
      '<div class="chatBody" id="chatBody"><div class="empty">بنحمّل الرسايل…</div></div>' +
      '<div class="quickRow" id="bookRow" style="border-top:1px dashed var(--line);margin-top:8px;padding-top:10px"></div>' +
      '<div class="quickRow" id="quickRow">' +
        ['السعر النهائي كام؟','ممكن معاينة إمتى؟','الوحدة لسه متاحة؟','فيها تفاوض؟'].map(function (t) {
          return '<button type="button" class="chip" data-quick="' + esc(t) + '">' + esc(t) + '</button>';
        }).join("") + '</div>' +
      '<form id="chatForm" class="chatForm"><input id="chatInput" maxlength="2000" placeholder="اكتب رسالتك…" autocomplete="off"><button class="btn p" type="submit">إرسال</button></form>';
    var body = document.getElementById("chatBody");
    var lastCount = -1;
    function bubble(m) {
      var mine = m.sender_id === me;
      return '<div class="bub' + (mine ? " me" : "") + '">' + esc(m.body).replace(/\n/g, "<br>") + '<span>' + timeShort(m.created_at) + '</span></div>';
    }
    async function load(scroll) {
      try {
        var ms = await API.messages(current);
        if (ms.length !== lastCount) {
          lastCount = ms.length;
          body.innerHTML = ms.length ? ms.map(bubble).join("") : '<div class="empty" style="margin:20px 0">مفيش رسايل لسه. ابدأ الكلام.</div>';
          if (scroll !== false) body.scrollTop = body.scrollHeight;
        }
      } catch (e) { if (lastCount < 0) body.innerHTML = '<div class="empty">تعذر تحميل الرسايل: ' + esc(e.message) + '</div>'; }
    }
    await load();
    var bookRow = document.getElementById("bookRow");
    if (bookRow && conv.listing_id && conv.seller_id !== me) {
      try {
        var av = await API.availability(conv.listing_id);
        if (av && av.length) {
          bookRow.innerHTML = '<button type="button" class="btn o sm" id="bookBtn">📅 احجز معاينة</button>';
          document.getElementById("bookBtn").addEventListener("click", async function () {
            bookRow.innerHTML = '<div style="width:100%;color:var(--mut);font-size:13px">بنحمّل المواعيد المتاحة…</div>';
            var taken = [];
            try { (await API.takenViewings(conv.listing_id)).forEach(function (t) { taken.push(Date.parse(t.starts_at)); }); } catch (e) {}
            var slots = [], now = Date.now();
            for (var d = 0; d < 14 && slots.length < 12; d++) {
              var day = new Date(); day.setHours(0, 0, 0, 0); day.setDate(day.getDate() + d);
              var wd = day.getDay();
              av.filter(function (x) { return Number(x.weekday) === wd; }).forEach(function (x) {
                var fh = Number(String(x.from_time).slice(0, 2)), th = Number(String(x.to_time).slice(0, 2));
                for (var h = fh; h < th && slots.length < 12; h++) {
                  var t = new Date(day); t.setHours(h, 0, 0, 0);
                  if (t.getTime() < now + 3600000) continue;
                  if (taken.indexOf(t.getTime()) > -1) continue;
                  slots.push(t);
                }
              });
            }
            if (!slots.length) { bookRow.innerHTML = '<div style="color:var(--mut);font-size:13px">مفيش مواعيد فاضية قريب. اكتب للبائع يقترح ميعاد.</div>'; return; }
            bookRow.innerHTML = '<div style="width:100%;font-size:13px;color:var(--mut);margin-bottom:6px">اختار ميعاد المعاينة:</div>' +
              slots.map(function (t) {
                return '<button type="button" class="chip" data-slot="' + t.toISOString() + '">' + arDT(t) + '</button>';
              }).join("");
            bookRow.querySelectorAll("[data-slot]").forEach(function (b) {
              b.addEventListener("click", async function () {
                var label = b.textContent;
                b.disabled = true; b.textContent = "بنحجز…";
                try {
                  await API.bookViewing(conv.listing_id, b.getAttribute("data-slot"));
                  bookRow.innerHTML = '<div style="width:100%;font-size:13px;color:#1f7a4d;font-weight:700">تم إرسال طلب المعاينة، والبائع هيتأكد ويوصلك الرد هنا في الشات.</div>';
                  toast("تم حجز المعاينة، والبائع هيتأكد في الشات");
                  await load();
                } catch (e) {
                  b.disabled = false; b.textContent = label;
                  toast("تعذر الحجز: " + (String(e.message).indexOf("already") > -1 ? "الموعد ده اتحجز" : e.message));
                }
              });
            });
          });
        }
      } catch (e) {}
    }
    document.querySelectorAll("[data-quick]").forEach(function (c) {
      c.addEventListener("click", function () {
        var inp = document.getElementById("chatInput");
        inp.value = c.getAttribute("data-quick");
        inp.focus();
      });
    });
    document.getElementById("chatForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      var input = document.getElementById("chatInput");
      var text = input.value.trim();
      if (!text) return;
      input.value = "";
      try { await API.sendMessage(current, text); await load(); }
      catch (err) {
        if (String(err.message).indexOf("contact_blocked") > -1) {
          var warn = document.getElementById("chatWarn");
          if (!warn) {
            warn = document.createElement("div");
            warn.id = "chatWarn";
            warn.className = "note";
            warn.style.marginTop = "8px";
            document.getElementById("chatForm").parentNode.appendChild(warn);
          }
          warn.textContent = "التواصل بيتم جوه الموقع لحد ما الصفقة تتسجل، فمينفعش تبعت أرقام تليفون أو إيميلات أو لينكات.";
          input.value = text;
        } else {
          toast("تعذر الإرسال: " + err.message);
          input.value = text;
        }
      }
    });
    setInterval(function () { load(false); }, 5000);
  }

  /* ---------------- favorites page ---------------- */
  async function initFavorites() {
    var grid = document.getElementById("favGrid");
    var empty = document.getElementById("favEmpty");
    var note = document.getElementById("favNote");
    if (!grid) return;
    var favs = favList();
    if (!favs.length) {
      grid.innerHTML = "";
      if (empty) empty.style.display = "block";
      if (note) note.style.display = "none";
      return;
    }
    if (empty) empty.style.display = "none";
    var items = [];
    var gone = [];
    for (var i = 0; i < favs.length; i++) {
      var f = favs[i];
      var isDb = /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(f.id);
      if (isDb && API.enabled) {
        var cur = null;
        try { cur = await API.getById(f.id); } catch (e) { cur = null; }
        if (cur) items.push(cur); else gone.push(f.id);
      } else {
        items.push({ id: f.id, title: f.title, area: f.area, price: f.price, img: f.img, purpose: "", type: "" });
      }
    }
    if (gone.length) {
      var all = favAll();
      gone.forEach(function (id) { delete all[id]; });
      favWrite(all);
    }
    var drops = items.filter(favDropped);
    grid.innerHTML = items.length ? items.map(cardHtml).join("") : '<div class="empty" style="grid-column:1/-1;margin:20px 0">الوحدات اللي في مفضلتك مش متاحة دلوقتي.</div>';
    if (note) {
      var msgs = [];
      if (drops.length) msgs.push("في " + drops.length + " وحدة من اللي في مفضلتك نزل سعرها. بص على العلامة الوردية.");
      if (gone.length) msgs.push("في " + gone.length + " إعلان اتشال من الموقع، وشلناه من المفضلة.");
      note.style.display = msgs.length ? "block" : "none";
      note.textContent = msgs.join(" ");
    }
    drops.forEach(function (p) { noteDrop(p.id); });
    clearDropFlags();
    window.addEventListener("favchange", function (e) {
      if (e.detail.on) return;
      var el = grid.querySelector('[data-fav="' + e.detail.id + '"]');
      var card = el && el.closest ? el.closest(".pcard") : null;
      if (card) card.remove();
      if (!grid.querySelector(".pcard") && empty) empty.style.display = "block";
    });
  }

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  /* ---------------- compare page ---------------- */
  async function initCompare() {
    var box = document.getElementById("cmpBox");
    if (!box) return;
    var ids = cmpAll();
    if (!ids.length) {
      box.innerHTML = '<div class="empty">مفيش وحدات في المقارنة. من صفحة الوحدات دوس «⇄» على أي وحدة (لحد 3 وحدات).<br><a class="btn p" style="margin-top:12px" href="properties.html">اتفرج على الوحدات</a></div>';
      return;
    }
    var items = [];
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i], p = null;
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-/.test(id) && API.enabled) {
        try { p = await API.getById(id); } catch (e) { p = null; }
      }
      if (!p) p = DEMO.filter(function (x) { return x.id === id; })[0] || null;
      if (p) items.push(p);
    }
    if (!items.length) {
      cmpWrite([]);
      box.innerHTML = '<div class="empty">الوحدات اللي كنت بتقارنها مش متاحة دلوقتي.</div>';
      return;
    }
    var rows = [
      ["السعر", function (p) { return priceText(p); }],
      ["المنطقة", function (p) { return esc(tArea(p.area)) + (p.city ? " - " + esc(tArea(p.city)) : ""); }],
      ["المساحة", function (p) { return p.size ? p.size + (enMode() ? " m²" : " م²") : "—"; }],
      ["الغرف", function (p) { return p.beds || "—"; }],
      ["الحمامات", function (p) { return p.baths || "—"; }],
      ["التشطيب", function (p) { return p.finishing ? esc(p.finishing) : "—"; }],
      ["الطابق", function (p) { return p.floor ? esc(p.floor) : "—"; }],
      ["الفرش", function (p) { return p.furnished ? "مفروشة" : "فاضية"; }],
      ["التسليم", function (p) { return p.delivery ? esc(p.delivery) : "—"; }],
      ["موثّق", function (p) { return p.verified ? "✓" : "—"; }],
      ["النوع", function (p) { return esc(p.type) + " · " + esc(p.purpose); }]
    ];
    var head = '<tr><th style="min-width:90px"></th>' + items.map(function (p) {
      return '<th style="min-width:170px;text-align:right"><a href="property.html?id=' + encodeURIComponent(p.id) + '"><img src="' + esc(imgOf(p)) + '" alt="" style="width:100%;height:96px;object-fit:cover;border-radius:10px;margin-bottom:6px"><span style="font-size:14px;color:var(--navy)">' + esc(p.title).slice(0, 60) + '</span></a></th>';
    }).join("") + '</tr>';
    var body = rows.map(function (r) {
      return '<tr><td style="font-weight:700;color:var(--mut);font-size:13px">' + r[0] + '</td>' + items.map(function (p) { return '<td>' + r[1](p) + '</td>'; }).join("") + '</tr>';
    }).join("");
    var links = '<tr><td></td>' + items.map(function (p) {
      return '<td><a class="btn o sm" href="property.html?id=' + encodeURIComponent(p.id) + '">شوف الإعلان</a> <button class="btn o sm" type="button" data-rm="' + esc(p.id) + '">شيل</button></td>';
    }).join("") + '</tr>';
    box.innerHTML = '<div style="overflow-x:auto"><table class="tbl" style="min-width:' + (120 + items.length * 180) + 'px"><tbody>' + head + body + links + '</tbody></table></div>' +
      '<p class="mob-hint">اسحب الجدول جنب ← عشان تشوف باقي الوحدات</p>';
    box.querySelectorAll("[data-rm]").forEach(function (b) {
      b.addEventListener("click", function () {
        var a = cmpAll().filter(function (x) { return x !== b.getAttribute("data-rm"); });
        cmpWrite(a);
        initCompare();
        cmpBar();
      });
    });
  }

  /* ---------------- alerts page ---------------- */
  function searchSummary(q) {
    var bits = [];
    if (q.area) bits.push(q.area);
    if (q.purpose) bits.push(q.purpose);
    if (q.type) bits.push(q.type);
    if (q.min_price || q.max_price) bits.push("من " + money(q.min_price || 0) + " لـ " + money(q.max_price || 0) + " ج.م");
    if (q.min_size) bits.push((enMode() ? "from " : "من ") + q.min_size + (enMode() ? " m²" : " م²"));
    if (q.beds) bits.push(q.beds + (enMode() ? " bedrooms or more" : " غرف أو أكتر"));
    return bits.length ? bits.join(" · ") : "أي وحدة جديدة على الموقع";
  }
  async function initAlerts() {
    var box = document.getElementById("alertsBox");
    if (!box) return;
    var s = null;
    try { s = await API.Auth.current(); } catch (e) {}
    if (!s) {
      box.innerHTML = '<div class="empty">لازم تدخل بحسابك عشان تشوف تنبيهاتك.<br><a class="btn p" style="margin-top:12px" href="login.html?next=alerts.html">دخول / تسجيل</a></div>';
      return;
    }
    var notes = [], searches = [];
    try { notes = await API.myNotifications(); } catch (e) {}
    try { searches = await API.mySearches(); } catch (e) {}
    var searchHtml = '<div class="card" style="margin-bottom:18px"><h3 style="margin-bottom:10px">عمليات بحث محفوظة (' + searches.length + ')</h3>' +
      (searches.length ? searches.map(function (q) {
        return '<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:9px 0">' +
          '<div style="font-size:14px">' + esc(searchSummary(q)) + '<div style="font-size:12px;color:var(--mut)">' + arD(q.created_at) + '</div></div>' +
          '<button class="btn o sm" data-dels="' + q.id + '">مسح</button></div>';
      }).join("") : '<p style="color:var(--mut)">مفيش بحث محفوظ. من صفحة الوحدات اختار الفلتر اللي يناسبك ودوس «احفظ البحث ده».</p>') +
      '<a class="btn o sm" href="properties.html" style="margin-top:10px">اتفرج على الوحدات</a></div>';
    var unread = notes.filter(function (n) { return !n.read_at; }).length;
    var notesHtml = '<div class="card"><h3 style="margin-bottom:10px">وحدات جديدة طابقت بحثك (' + notes.length + ')' + (unread ? ' <span class="bdg gold">' + unread + ' جديد</span>' : '') + '</h3>' +
      (notes.length ? notes.map(function (n) {
        return '<div style="border-bottom:1px solid var(--line);padding:10px 0">' +
          '<a href="' + esc(n.link || "#") + '" style="font-weight:700;color:var(--navy)">' + esc(n.title) + '</a>' +
          '<div style="font-size:13.5px;color:#3c4a57">' + esc(n.body || "") + '</div>' +
          '<div style="font-size:12px;color:var(--mut)">' + agoText(n.created_at) + (n.read_at ? "" : ' · <b style="color:#c2185b">جديد</b>') + '</div></div>';
      }).join("") : '<p style="color:var(--mut)">لسه مفيش تنبيهات. أول ما تنزل وحدة تطابق بحث محفوظ، هتلاقيها هنا.</p>') + '</div>';
    box.innerHTML = searchHtml + notesHtml;
    box.querySelectorAll("[data-dels]").forEach(function (b) {
      b.addEventListener("click", async function () {
        b.disabled = true;
        try { await API.deleteSearch(b.getAttribute("data-dels")); initAlerts(); } catch (e) { b.disabled = false; }
      });
    });
    API.markNotificationsRead();
  }

  async function initWanted() {
    var list = document.getElementById("wantedList");
    var formBox = document.getElementById("wantedFormBox");
    if (!list) return;
    var s = await API.Auth.current();
    var me = s ? s.user.id : null;

    function wantedCard(w) {
      var budget = w.budget_max
        ? (w.budget_min ? money(w.budget_min) + " – " + money(w.budget_max) : "حتى " + money(w.budget_max)) + " ج.م"
        : "ميزانية مفتوحة";
      var beds = w.beds ? arNum(w.beds) + (enMode() ? " bedrooms" : " غرف") : "";
      var bits = [w.type, w.area, w.city].filter(Boolean).join(" · ");
      return '<div class="card" style="display:flex;flex-direction:column;gap:6px">' +
        '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="color:var(--navy)">مطلوب ' + esc(w.purpose === "إيجار" ? "للإيجار" : "للبيع") + '</b>' +
        '<span class="bdg gold">' + esc(w.purpose) + '</span></div>' +
        '<div style="font-size:16px;font-weight:700">' + esc(bits) + '</div>' +
        (beds ? '<div style="font-size:14px;color:var(--mut)">' + esc(beds) + '</div>' : '') +
        '<div style="font-size:15px">الميزانية: <b>' + esc(budget) + '</b></div>' +
        (w.notes ? '<div style="font-size:13.5px;color:var(--mut)">' + esc(w.notes) + '</div>' : '') +
        '<div style="font-size:12.5px;color:var(--mut);margin-top:auto">' + esc(w.poster_name || "باحث") + ' · ' + arD(w.created_at) + '</div>' +
        (me && w.user_id === me ? '<button class="btn o sm" data-close="' + esc(w.id) + '">إغلاق الطلب</button>' : '') +
      '</div>';
    }

    async function load() {
      var rows = [];
      try { rows = await API.wantedPosts(); }
      catch (e) { list.innerHTML = '<div class="empty">تعذر تحميل الطلبات: ' + esc(e.message) + '</div>'; return; }
      if (!rows.length) { list.innerHTML = '<div class="empty">مفيش طلبات منشورة لسه. اكتب أول طلب.</div>'; return; }
      list.innerHTML = '<div class="grid g3">' + rows.map(wantedCard).join("") + '</div>';
      list.querySelectorAll("[data-close]").forEach(function (b) {
        b.addEventListener("click", async function () {
          b.disabled = true;
          try { await API.closeWanted(b.getAttribute("data-close")); toast("تم إغلاق الطلب."); await load(); }
          catch (e) { b.disabled = false; toast("تعذر الإغلاق: " + e.message); }
        });
      });
    }

    if (formBox) {
      if (!s) {
        formBox.innerHTML = '<div class="card" style="padding:16px"><div style="font-size:14px;color:var(--mut)">سجل دخول عشان تنشر طلبك وتتابعه.</div><a class="btn p sm" style="margin-top:10px" href="login.html?next=wanted.html">دخول / تسجيل</a></div>';
      } else {
        formBox.innerHTML = '<div class="card" style="padding:16px">' +
          '<h3 style="margin-bottom:10px">اكتب طلبك</h3>' +
          '<div class="grid g2" style="gap:10px">' +
            '<div class="field"><label>الغرض</label><select id="wPurpose"><option value="بيع">شراء</option><option value="إيجار">إيجار</option></select></div>' +
            '<div class="field"><label>نوع الوحدة</label><select id="wType"><option>شقة</option><option>فيلا</option><option>تاون هاوس</option><option>أرض</option><option>محل</option><option>مكتب</option></select></div>' +
            '<div class="field"><label>المنطقة</label><input id="wArea" placeholder="مثال: التجمع الخامس"></div>' +
            '<div class="field"><label>المدينة</label><input id="wCity" value="القاهرة"></div>' +
            '<div class="field"><label>أقل ميزانية (ج.م)</label><input id="wMin" type="number" min="0" inputmode="numeric"></div>' +
            '<div class="field"><label>أعلى ميزانية (ج.م)</label><input id="wMax" type="number" min="0" inputmode="numeric"></div>' +
            '<div class="field"><label>عدد الغرف</label><input id="wBeds" type="number" min="0" max="20" inputmode="numeric"></div>' +
          '</div>' +
          '<div class="field"><label>تفاصيل إضافية (اختياري)</label><textarea id="wNotes" rows="3" maxlength="400" placeholder="مثال: تشطيب سوبر لوكس، دور متوسط، تسليم فوري"></textarea></div>' +
          '<button class="btn p sm" id="wSend" style="width:100%;margin-top:8px">انشر الطلب</button>' +
          '<div id="wMsg" style="font-size:13px;margin-top:8px"></div>' +
        '</div>';
        document.getElementById("wSend").addEventListener("click", async function () {
          var msg = document.getElementById("wMsg");
          var body = {
            purpose: document.getElementById("wPurpose").value,
            type: document.getElementById("wType").value,
            area: document.getElementById("wArea").value.trim(),
            city: document.getElementById("wCity").value.trim() || "القاهرة",
            budget_min: Number(document.getElementById("wMin").value) || null,
            budget_max: Number(document.getElementById("wMax").value) || null,
            beds: document.getElementById("wBeds").value === "" ? null : Number(document.getElementById("wBeds").value),
            notes: document.getElementById("wNotes").value.trim() || null
          };
          if (!body.area) { msg.textContent = "اكتب المنطقة."; return; }
          if (body.budget_min && body.budget_max && body.budget_min > body.budget_max) { msg.textContent = "أقل ميزانية أكبر من أعلاها."; return; }
          this.disabled = true; msg.textContent = "بننشر…";
          try {
            await API.createWanted(body);
            msg.textContent = "طلبك اتنشر.";
            toast("طلبك اتنشر، وأصحاب الوحدات هيشوفوه");
            document.getElementById("wNotes").value = "";
            await load();
          } catch (e) {
            this.disabled = false;
            msg.textContent = String(e.message).indexOf("contact_blocked") > -1 ? "شيل أي رقم أو لينك من الطلب." : ("تعذر النشر: " + e.message);
          }
        });
      }
    }
    await load();
  }

  async function initCard() {
    var root = document.getElementById("cardRoot");
    if (!root) return;
    var id = new URLSearchParams(window.location.search).get("id");
    var back = document.getElementById("backLink");
    if (back && id) back.setAttribute("href", "property.html?id=" + encodeURIComponent(id));
    var p = null;
    if (API.enabled && id) { try { p = await API.getById(id); } catch (e) { console.warn(e.message); } }
    if (!p && id) p = DEMO.filter(function (x) { return x.id === id; })[0];
    if (!p) {
      root.innerHTML = '<div class="empty"><h2>الوحدة مش موجودة</h2><p style="margin:10px 0 16px">يمكن الإعلان اتحذف أو الرابط قديم.</p><a class="btn p" href="properties.html">كل الوحدات</a></div>';
      return;
    }
    document.title = "كارت " + p.title + " | " + (S.brand || "عقارات");
    var imgs = (p.images && p.images.length ? p.images : ["assets/img/facade.jpg"]).slice(0, 4);
    var rows = [["النوع", p.type], ["الغرض", p.purpose], ["المنطقة", p.area], ["المدينة", p.city],
      ["المساحة", p.size ? p.size + (enMode() ? " m²" : " م²") : ""], ["الغرف", p.beds || ""],
      ["الحمامات", p.baths || ""], ["التشطيب", p.finishing], ["التسليم", p.delivery],
      ["الفرش", p.furnished ? "مفروشة" : "فاضية"]].filter(function (x) { return x[1] !== undefined && x[1] !== null && x[1] !== ""; });
    var contact = [];
    if (S.phone) contact.push("تليفون: " + S.phone);
    if (S.email) contact.push("إيميل: " + S.email);
    if (S.address) contact.push(S.address);
    if (!contact.length) contact.push("للتواصل والاستفسار من خلال الموقع: " + location.host + location.pathname.replace(/card\.html$/, ""));
    var perMeter = p.size && p.price ? money(Math.round(p.price / p.size)) + " ج.م للمتر" : "";
    var priceAr = priceText(p);
    root.innerHTML = '<div class="cardpdf" style="background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:2px solid var(--navy);padding-bottom:12px;margin-bottom:14px">' +
        '<div><div style="font-size:19px;font-weight:800;color:var(--navy)">' + esc(S.brand || "ديارك") + '</div>' +
        '<div style="font-size:11px;color:var(--mut);letter-spacing:1.5px;margin-top:2px">' + esc(S.brandEn || "") + '</div></div>' +
        '<div style="font-size:11.5px;color:var(--mut);text-align:left;line-height:1.7">كارت وحدة<br>' + arD(new Date()) + '</div>' +
      '</div>' +
      '<h1 style="font-size:19px;margin:0 0 4px;line-height:1.5">' + esc(p.title) + '</h1>' +
      '<div style="font-size:12.5px;color:var(--mut);margin-bottom:8px">📍 ' + esc(tArea(p.area)) + (p.city ? " - " + esc(tArea(p.city)) : "") + '</div>' +
      '<div style="font-size:21px;font-weight:800;color:var(--navy)">' + priceAr + '</div>' +
      (perMeter ? '<div style="font-size:12.5px;color:var(--mut);margin-bottom:10px">' + perMeter + '</div>' : '<div style="margin-bottom:10px"></div>') +
      '<div style="display:grid;grid-template-columns:' + (imgs.length === 1 ? '1fr' : '1fr 1fr') + ';gap:6px;margin-bottom:14px">' +
        imgs.map(function (u) { return '<img src="' + esc(u) + '" alt="' + esc(p.title) + '" style="width:100%;height:' + (imgs.length === 1 ? '260px' : '140px') + ';object-fit:cover;border-radius:9px">'; }).join("") +
      '</div>' +
      '<table class="tbl" style="width:100%;margin-bottom:12px">' + rows.map(function (x) { return '<tr><th style="text-align:right;width:36%;font-size:12.5px">' + esc(x[0]) + '</th><td style="font-size:12.5px">' + esc(String(x[1])) + '</td></tr>'; }).join("") + '</table>' +
      (p.description ? '<div style="font-size:12.5px;color:#334;line-height:1.9;margin-bottom:12px">' + esc(String(p.description).slice(0, 700)) + '</div>' : '') +
      '<div style="border-top:1px solid var(--line);padding-top:10px;font-size:12.5px;color:#334;line-height:1.9">' + contact.map(esc).join("<br>") + '</div>' +
      '<div style="font-size:11px;color:var(--mut);margin-top:8px;line-height:1.8">الوحدة معروضة من خلال ' + esc(S.brand || "ديارك") + '. المواصفات والسعر مكتوبين من صاحب الإعلان، ويتم التأكد منهم قبل إتمام أي صفقة.</div>' +
    '</div>';
    var pb = document.getElementById("printBtn");
    if (pb) pb.addEventListener("click", function () { window.print(); });
  }

  /* زرار إظهار/إخفاء الباسورد في كل خانة باسورد */
  function initPasswordToggles() {
    var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 12S6 5.8 12 5.8 21.8 12 21.8 12 18 18.2 12 18.2 2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="2.9"/></svg>';
    var EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 12S6 5.8 12 5.8 21.8 12 21.8 12 18 18.2 12 18.2 2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="2.9"/><path d="M4 20 20 4"/></svg>';
    [].forEach.call(document.querySelectorAll('input[type="password"]'), function (inp) {
      if (inp.getAttribute("data-pw")) return;
      inp.setAttribute("data-pw", "1");
      var wrap = document.createElement("span");
      wrap.className = "pw-wrap";
      inp.parentNode.insertBefore(wrap, inp);
      wrap.appendChild(inp);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pw-toggle";
      btn.setAttribute("aria-pressed", "false");
      var setLabel = function (shown) {
        var t = enMode() ? (shown ? "Hide password" : "Show password") : (shown ? "إخفاء الباسورد" : "إظهار الباسورد");
        btn.setAttribute("aria-label", t);
        btn.setAttribute("title", t);
      };
      btn.innerHTML = EYE;
      setLabel(false);
      btn.addEventListener("click", function () {
        var show = inp.type === "password";
        inp.type = show ? "text" : "password";
        btn.innerHTML = show ? EYE_OFF : EYE;
        btn.setAttribute("aria-pressed", show ? "true" : "false");
        setLabel(show);
        inp.focus();
        try { var v = inp.value; inp.setSelectionRange(v.length, v.length); } catch (e) {}
      });
      wrap.appendChild(btn);
    });
  }

  document.addEventListener("DOMContentLoaded", async function () {
    initNav();
    initPasswordToggles();
    wireSite();
    var page = document.body.getAttribute("data-page") || "";
    var isDetail = !!document.getElementById("detailRoot");
    try {
      if (page === "home" || page === "index.html") await initHome();
      else if (page === "login") await initLogin();
      else if (page === "add") await initAdd();
      else if (page === "mine") await initMine();
      else if (page === "messages") await initMessages();
      else if (page === "favorites") await initFavorites();
      else if (page === "alerts") await initAlerts();
      else if (page === "wanted.html") await initWanted();
      else if (page === "compare") await initCompare();
      else if (page === "card" || document.getElementById("cardRoot")) await initCard();
      else if (page === "detail" || (page === "properties.html" && isDetail)) await initDetail();
      else if (page === "listings" || page === "properties.html") await initListings();
    } catch (e) { console.error(e); }
    await initAuthSlot();
    cmpBar();
    wireSite();
  });
})();
