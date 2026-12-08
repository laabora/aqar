(function () {
  var S = window.SITE || {};
  var P = window.PROPERTIES || [];

  function money(n) {
    return new Intl.NumberFormat("en-US").format(n);
  }
  function priceText(p) {
    var unit = p.priceUnit ? " / " + p.priceUnit : "";
    return money(p.price) + " ج.م" + unit;
  }
  function waLink(text) {
    if (!S.whatsapp) return "#contact";
    return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text || "السلام عليكم، عايز أستفسر عن وحدة عقارية.");
  }
  function wireWhatsApp() {
    document.querySelectorAll("[data-wa]").forEach(function (el) {
      el.setAttribute("href", waLink(el.getAttribute("data-wa-text") || undefined));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    });
    document.querySelectorAll("[data-site=phone]").forEach(function (el) {
      el.textContent = S.phone || "";
      if (S.phone) el.setAttribute("href", "tel:" + S.phone.replace(/\s/g, ""));
    });
    document.querySelectorAll("[data-site=email]").forEach(function (el) {
      el.textContent = S.email || "";
      if (S.email) el.setAttribute("href", "mailto:" + S.email);
    });
    document.querySelectorAll("[data-site=address]").forEach(function (el) { el.textContent = S.address || ""; });
    document.querySelectorAll("[data-site=hours]").forEach(function (el) { el.textContent = S.hours || ""; });
    document.querySelectorAll("[data-site=license]").forEach(function (el) { el.textContent = S.license || ""; });
    document.querySelectorAll("[data-site=brand]").forEach(function (el) { el.textContent = S.brand || ""; });
    document.querySelectorAll("[data-site=brandEn]").forEach(function (el) { el.textContent = S.brandEn || ""; });
  }
  function initNav() {
    var b = document.querySelector(".burger");
    var m = document.querySelector(".mnav");
    if (b && m) b.addEventListener("click", function () {
      m.classList.toggle("open");
      b.setAttribute("aria-expanded", m.classList.contains("open") ? "true" : "false");
    });
    var y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
  }
  function specsHtml(p) {
    var out = [];
    if (p.beds) out.push("<span><i>◼</i>" + p.beds + " غرف</span>");
    if (p.baths) out.push("<span><i>◼</i>" + p.baths + " حمام</span>");
    if (p.size) out.push("<span><i>◼</i>" + p.size + " م²</span>");
    if (p.delivery) out.push("<span><i>◼</i>" + p.delivery + "</span>");
    return out.join("");
  }
  function cardHtml(p) {
    return '<article class="pcard">' +
      '<a class="ph" href="property.html?id=' + encodeURIComponent(p.id) + '">' +
        '<img src="' + p.img + '" alt="' + p.title + '" loading="lazy">' +
        '<div class="badges"><span class="bdg gold">' + p.purpose + '</span><span class="bdg">' + p.type + '</span></div>' +
      '</a>' +
      '<div class="body">' +
        '<div class="price">' + priceText(p) + '</div>' +
        '<h3><a href="property.html?id=' + encodeURIComponent(p.id) + '">' + p.title + '</a></h3>' +
        '<div class="loc">📍 ' + p.area + ' - ' + p.city + ' &nbsp;·&nbsp; كود ' + p.ref + '</div>' +
        '<div class="specs">' + specsHtml(p) + '</div>' +
      '</div>' +
    '</article>';
  }
  function renderInto(el, list) {
    if (!el) return;
    el.innerHTML = list.map(cardHtml).join("");
  }

  /* ---------- home ---------- */
  function initHome() {
    renderInto(document.getElementById("featured"), P.slice(0, 6));
    var form = document.getElementById("quickSearch");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = [];
      ["purpose", "type", "area"].forEach(function (k) {
        var v = form.querySelector('[name="' + k + '"]');
        if (v && v.value) q.push(k + "=" + encodeURIComponent(v.value));
      });
      window.location.href = "properties.html" + (q.length ? "?" + q.join("&") : "");
    });
    var areas = {};
    P.forEach(function (p) { areas[p.area] = (areas[p.area] || 0) + 1; });
    var box = document.getElementById("areaChips");
    if (box) {
      box.innerHTML = Object.keys(areas).map(function (a) {
        return '<a class="chip" href="properties.html?area=' + encodeURIComponent(a) + '">' + a + ' <b style="color:var(--gold-d)">' + areas[a] + '</b></a>';
      }).join("");
    }
    var total = document.getElementById("statTotal");
    if (total) total.textContent = P.length;
  }

  /* ---------- listings ---------- */
  function initListings() {
    var state = { purpose: "", type: "", area: "", budget: "", beds: "", sort: "new" };
    var params = new URLSearchParams(window.location.search);
    ["purpose", "type", "area", "budget", "beds", "sort"].forEach(function (k) {
      if (params.get(k)) state[k] = params.get(k);
    });
    var els = {
      purpose: document.getElementById("fPurpose"),
      type: document.getElementById("fType"),
      area: document.getElementById("fArea"),
      budget: document.getElementById("fBudget"),
      beds: document.getElementById("fBeds"),
      sort: document.getElementById("fSort")
    };
    var grid = document.getElementById("listings");
    var count = document.getElementById("count");

    var types = [], areas = [];
    P.forEach(function (p) {
      if (types.indexOf(p.type) < 0) types.push(p.type);
      if (areas.indexOf(p.area) < 0) areas.push(p.area);
    });
    if (els.type) els.type.innerHTML = '<option value="">كل الأنواع</option>' + types.map(function (t) { return '<option value="' + t + '">' + t + '</option>'; }).join("");
    if (els.area) els.area.innerHTML = '<option value="">كل المناطق</option>' + areas.map(function (a) { return '<option value="' + a + '">' + a + '</option>'; }).join("");
    Object.keys(els).forEach(function (k) {
      if (els[k]) { els[k].value = state[k] || ""; els[k].addEventListener("change", apply); }
    });
    document.querySelectorAll("[data-purpose]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        state.purpose = b.getAttribute("data-purpose");
        apply();
      });
    });

    function apply() {
      Object.keys(els).forEach(function (k) { if (els[k] && els[k].tagName === "SELECT") state[k] = els[k].value; });
      document.querySelectorAll("[data-purpose]").forEach(function (b) {
        b.classList.toggle("on", b.getAttribute("data-purpose") === state.purpose);
      });
      var list = P.filter(function (p) {
        if (state.purpose && p.purpose !== state.purpose) return false;
        if (state.type && p.type !== state.type) return false;
        if (state.area && p.area !== state.area) return false;
        if (state.beds && (p.beds || 0) < Number(state.beds)) return false;
        if (state.budget) {
          var b = state.budget.split("-");
          var lo = Number(b[0]), hi = b[1] ? Number(b[1]) : Infinity;
          if (p.purpose === "إيجار") return false;
          if (p.price < lo || p.price > hi) return false;
        }
        return true;
      });
      var sort = state.sort || "new";
      list.sort(function (a, b) {
        if (sort === "price-asc") return a.price - b.price;
        if (sort === "price-desc") return b.price - a.price;
        if (sort === "size") return b.size - a.size;
        return P.indexOf(a) - P.indexOf(b);
      });
      if (grid) grid.innerHTML = list.map(cardHtml).join("");
      if (count) count.textContent = list.length ? ("النتائج: " + list.length + " وحدة") : "";
      var empty = document.getElementById("empty");
      if (empty) empty.style.display = list.length ? "none" : "block";
      var q = [];
      ["purpose", "type", "area", "budget", "beds", "sort"].forEach(function (k) {
        if (state[k] && !(k === "sort" && state[k] === "new")) q.push(k + "=" + encodeURIComponent(state[k]));
      });
      var url = "properties.html" + (q.length ? "?" + q.join("&") : "");
      if (window.history && window.history.replaceState) window.history.replaceState(null, "", url);
    }
    apply();
  }

  /* ---------- detail ---------- */
  function initDetail() {
    var id = new URLSearchParams(window.location.search).get("id");
    var p = P.filter(function (x) { return x.id === id; })[0];
    var root = document.getElementById("detailRoot");
    if (!root) return;
    if (!p) {
      root.innerHTML = '<div class="empty"><h2>الوحدة غير موجودة</h2><p style="margin:10px 0 18px">يمكن الرابط قديم أو الوحدة اتأجرت/اتباعت. شوف باقي الوحدات المتاحة.</p><a class="btn p" href="properties.html">كل الوحدات</a></div>';
      return;
    }
    document.title = p.title + " | " + (S.brand || "عقارات");
    var gallery = (p.gallery && p.gallery.length ? p.gallery : [p.img]);
    var facts = [];
    if (p.beds) facts.push(p.beds + " غرف نوم");
    if (p.baths) facts.push(p.baths + " حمام");
    if (p.size) facts.push(p.size + " م²");
    facts.push(p.type);
    var msg = "السلام عليكم، مهتم بالوحدة " + p.ref + " - " + p.title + ". ممكن تفاصيل أكتر ومعاينة؟";
    root.innerHTML =
      '<div class="crumbs"><a href="index.html">الرئيسية</a> / <a href="properties.html">الوحدات</a> / ' + p.ref + '</div>' +
      '<div class="detail">' +
        '<div>' +
          '<div class="gallery">' +
            '<div class="main"><img id="mainImg" src="' + gallery[0] + '" alt="' + p.title + '"></div>' +
            '<div class="thumbs">' + gallery.map(function (g, i) {
              return '<button class="' + (i === 0 ? "on" : "") + '" data-src="' + g + '"><img src="' + g + '" alt="صورة ' + (i + 1) + '"></button>';
            }).join("") + '</div>' +
          '</div>' +
          '<div class="prose">' +
            '<h2>عن الوحدة</h2><p>' + p.desc + '</p>' +
            '<h2>المميزات</h2><ul>' + p.features.map(function (f) { return "<li>" + f + "</li>"; }).join("") + '</ul>' +
            '<div class="info">كل البيانات والأسعار على الموقع للعرض التجريبي. الأسعار والتوافر بيتأكدوا مع فريق البيع قبل أي اتفاق.</div>' +
          '</div>' +
        '</div>' +
        '<aside class="panel">' +
          '<h1>' + p.title + '</h1>' +
          '<div class="loc" style="color:var(--mut);font-size:14px">📍 ' + p.area + ' - ' + p.city + '</div>' +
          '<div class="price">' + priceText(p) + '</div>' +
          '<div class="ref">كود الوحدة: ' + p.ref + ' &nbsp;·&nbsp; ' + p.purpose + '</div>' +
          '<div class="facts">' + facts.map(function (f) { return "<span>" + f + "</span>"; }).join("") + '</div>' +
          '<div class="kv">' +
            '<div><b>المساحة</b><span>' + p.size + ' م²</span></div>' +
            '<div><b>التسليم</b><span>' + p.delivery + '</span></div>' +
            '<div><b>التشطيب</b><span>' + p.finishing + '</span></div>' +
            '<div><b>طريقة الدفع</b><span>' + p.payment + '</span></div>' +
          '</div>' +
          '<a class="btn w" data-wa href="#" data-wa-text="' + msg.replace(/"/g, "&quot;") + '">اسأل عن الوحدة على واتساب</a>' +
          '<a class="btn o" data-site="phone" href="#">اتصال</a>' +
          '<div class="hint">الرد خلال ساعات العمل · المعاينة مجانية</div>' +
        '</aside>' +
      '</div>' +
      '<section style="padding-top:34px"><div class="sec-head"><div><h2>وحدات مشابهة</h2><p class="sub">اختيارات قريبة من نفس المنطقة أو النوع</p></div><a class="btn o sm" href="properties.html">كل الوحدات</a></div><div class="grid g3" id="similar"></div></section>';

    var mainImg = document.getElementById("mainImg");
    root.querySelectorAll(".thumbs button").forEach(function (b) {
      b.addEventListener("click", function () {
        mainImg.src = b.getAttribute("data-src");
        root.querySelectorAll(".thumbs button").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
      });
    });
    var similar = P.filter(function (x) { return x.id !== p.id && (x.area === p.area || x.type === p.type); }).slice(0, 3);
    renderInto(document.getElementById("similar"), similar.length ? similar : P.filter(function (x) { return x.id !== p.id; }).slice(0, 3));
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    wireWhatsApp();
    var page = document.body.getAttribute("data-page") || "";
    var isDetail = !!document.getElementById("detailRoot");
    if (page === "home" || page === "index.html") initHome();
    if (page === "detail" || (page === "properties.html" && isDetail)) initDetail();
    else if (page === "listings" || page === "properties.html") initListings();
  });
})();
