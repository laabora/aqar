(function () {
  var S = window.SITE || {};
  var DEMO = window.PROPERTIES || [];
  var API = window.API || {};

  function money(n) { return new Intl.NumberFormat("en-US").format(Math.round(Number(n) || 0)); }
  function priceText(p) {
    var unit = p.price_unit ? " / " + p.price_unit : "";
    return money(p.price) + " ج.م" + unit;
  }
  function waLink(text) {
    if (!S.whatsapp) return "#contact";
    return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text || "السلام عليكم، عايز أستفسر عن وحدة عقارية.");
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function waMsg(p) {
    return "السلام عليكم، مهتم بالوحدة: " + p.title + " (" + p.area + " - " + priceText(p) + "). ممكن تفاصيل أكتر؟";
  }
  function wireSite() {
    document.querySelectorAll("[data-wa]").forEach(function (el) {
      el.setAttribute("href", waLink(el.getAttribute("data-wa-text") || undefined));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    });
    var map = { phone: "phone", email: "email", address: "address", hours: "hours", license: "license", brand: "brand", brandEn: "brandEn" };
    Object.keys(map).forEach(function (k) {
      document.querySelectorAll("[data-site=" + k + "]").forEach(function (el) {
        el.textContent = S[map[k]] || "";
        if (k === "phone" && S.phone) el.setAttribute("href", "tel:" + S.phone.replace(/\s/g, ""));
        if (k === "email" && S.email) el.setAttribute("href", "mailto:" + S.email);
      });
    });
  }
  function initNav() {
    var b = document.querySelector(".burger"), m = document.querySelector(".mnav");
    if (b && m) b.addEventListener("click", function () { m.classList.toggle("open"); });
    var y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
  }
  async function initAuthSlot() {
    var slot = document.getElementById("authSlot");
    if (!slot || !API.Auth) return null;
    var s = await API.Auth.current();
    if (s) {
      slot.innerHTML = '<a class="btn o sm" href="my-listings.html">وحداتي</a><a class="btn p sm" href="add-listing.html">أضف وحدتك</a>';
    } else {
      slot.innerHTML = '<a class="btn o sm" href="login.html">دخول</a><a class="btn g sm" href="login.html?mode=signup">أضف وحدتك</a>';
    }
    return s;
  }
  function specsHtml(p) {
    var out = [];
    if (p.beds) out.push("<span><i>◼</i>" + p.beds + " غرف</span>");
    if (p.baths) out.push("<span><i>◼</i>" + p.baths + " حمام</span>");
    if (p.size) out.push("<span><i>◼</i>" + p.size + " م²</span>");
    if (p.delivery) out.push("<span><i>◼</i>" + esc(p.delivery) + "</span>");
    return out.join("");
  }
  function imgOf(p) {
    if (p.images && p.images.length) return p.images[0];
    return p.img || "assets/img/facade.jpg";
  }
  function cardHtml(p) {
    var href = "property.html?id=" + encodeURIComponent(p.id);
    return '<article class="pcard">' +
      '<a class="ph" href="' + href + '"><img src="' + esc(imgOf(p)) + '" alt="' + esc(p.title) + '" loading="lazy">' +
      '<div class="badges"><span class="bdg gold">' + esc(p.purpose) + '</span><span class="bdg">' + esc(p.type) + '</span></div></a>' +
      '<div class="body"><div class="price">' + priceText(p) + '</div>' +
      '<h3><a href="' + href + '">' + esc(p.title) + '</a></h3>' +
      '<div class="loc">📍 ' + esc(p.area) + (p.city ? " - " + esc(p.city) : "") + '</div>' +
      '<div class="specs">' + specsHtml(p) + '</div></div></article>';
  }
  function renderInto(el, items) { if (el) el.innerHTML = items.map(cardHtml).join(""); }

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
    if (chips) {
      chips.innerHTML = Object.keys(areas).sort(function (a, b) { return areas[b] - areas[a]; }).map(function (a) {
        return '<a class="chip" href="properties.html?area=' + encodeURIComponent(a) + '">' + esc(a) + ' <b style="color:var(--gold-d)">' + areas[a] + '</b></a>';
      }).join("");
    }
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
  async function initListings() {
    var params = new URLSearchParams(window.location.search);
    var state = {
      area: params.get("area") || "", purpose: params.get("purpose") || "",
      type: params.get("type") || "", budget: params.get("budget") || "",
      beds: params.get("beds") || "", sort: params.get("sort") || "new"
    };
    var els = {
      area: document.getElementById("fArea"), type: document.getElementById("fType"),
      budget: document.getElementById("fBudget"), beds: document.getElementById("fBeds"),
      sort: document.getElementById("fSort")
    };
    var grid = document.getElementById("listings"), countEl = document.getElementById("count"), empty = document.getElementById("empty");
    var types = ["شقة", "فيلا", "تاون هاوس", "مكتب", "محل", "شاليه", "أرض", "عمارة", "مخزن"];
    if (els.type) els.type.innerHTML = '<option value="">كل الأنواع</option>' + types.map(function (t) { return '<option value="' + t + '">' + t + '</option>'; }).join("");
    if (els.area) els.area.value = state.area;
    if (els.type) els.type.value = state.type;
    if (els.budget) els.budget.value = state.budget;
    if (els.beds) els.beds.value = state.beds;
    if (els.sort) els.sort.value = state.sort;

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
      if (!res) { res = demoFilter(); usedDemo = true; }
      if (grid) grid.innerHTML = res.items.map(cardHtml).join("");
      if (countEl) countEl.textContent = res.items.length ? ("النتائج: " + res.total + " وحدة" + (usedDemo ? " (بيانات تجريبية)" : "")) : "";
      if (empty) empty.style.display = res.items.length ? "none" : "block";
      var note = document.getElementById("demoNote");
      if (note) note.style.display = usedDemo && !API.enabled ? "block" : "none";
    }
    await apply();
  }

  /* ---------------- detail ---------------- */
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
    var gallery = (p.images && p.images.length ? p.images : (p.gallery && p.gallery.length ? p.gallery : [imgOf(p)]));
    var facts = [];
    if (p.beds) facts.push(p.beds + " غرف نوم");
    if (p.baths) facts.push(p.baths + " حمام");
    if (p.size) facts.push(p.size + " م²");
    facts.push(p.type);
    var phone = p.contact_phone || S.whatsapp;
    var waHref = phone ? "https://wa.me/" + String(phone).replace(/[^\d]/g, "") + "?text=" + encodeURIComponent(waMsg(p)) : waLink(waMsg(p));
    var kv = [];
    if (p.size) kv.push(["المساحة", p.size + " م²"]);
    if (p.delivery) kv.push(["التسليم", p.delivery]);
    if (p.finishing) kv.push(["التشطيب", p.finishing]);
    if (p.price_unit) kv.push(["نوع السعر", p.price_unit]);
    kv.push(["تاريخ الإعلان", new Date(p.created_at || Date.now()).toLocaleDateString("ar-EG")]);
    root.innerHTML =
      '<div class="crumbs"><a href="index.html">الرئيسية</a> / <a href="properties.html">الوحدات</a> / ' + esc(p.type) + ' في ' + esc(p.area) + '</div>' +
      '<div class="detail"><div>' +
        '<div class="gallery"><div class="main"><img id="mainImg" src="' + esc(gallery[0]) + '" alt="' + esc(p.title) + '"></div>' +
        (gallery.length > 1 ? '<div class="thumbs">' + gallery.map(function (g, i) {
          return '<button class="' + (i === 0 ? "on" : "") + '" data-src="' + esc(g) + '"><img src="' + esc(g) + '" alt="صورة ' + (i + 1) + '"></button>';
        }).join("") + '</div>' : '') + '</div>' +
        '<div class="prose"><h2>عن الوحدة</h2><p>' + (p.description ? esc(p.description).replace(/\n/g, "<br>") : "لم يكتب صاحب الإعلان وصفًا للوحدة.") + '</p>' +
        '<div class="info">بيانات الإعلان مكتوبة من صاحب الوحدة. راجع المستندات والمساحة بنفسك قبل أي دفعة، ومتسلمش أي مبلغ قبل معاينة الوحدة والتعاقد الكتابي.</div></div>' +
      '</div><aside class="panel">' +
        '<h1>' + esc(p.title) + '</h1>' +
        '<div style="color:var(--mut);font-size:14px">📍 ' + esc(p.area) + (p.city ? " - " + esc(p.city) : "") + '</div>' +
        '<div class="price">' + priceText(p) + '</div>' +
        '<div class="ref">' + esc(p.purpose) + ' · ' + esc(p.type) + (p.contact_name ? " · " + esc(p.contact_name) : "") + '</div>' +
        '<div class="facts">' + facts.map(function (f) { return "<span>" + esc(f) + "</span>"; }).join("") + '</div>' +
        '<div class="kv">' + kv.map(function (x) { return '<div><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span></div>'; }).join("") + '</div>' +
        '<a class="btn w" href="' + waHref + '" target="_blank" rel="noopener">اسأل صاحب الإعلان على واتساب</a>' +
        (p.contact_phone ? '<a class="btn o" href="tel:' + esc(String(p.contact_phone).replace(/\s/g, "")) + '">اتصال: ' + esc(p.contact_phone) + '</a>' : '') +
        '<div class="hint">اتفق مع صاحب الوحدة قبل أي معاينة أو دفع</div></aside></div>' +
      '<section style="padding-top:34px"><div class="sec-head"><div><h2>وحدات تانية</h2><p class="sub">إعلانات قريبة من نفس المنطقة</p></div><a class="btn o sm" href="properties.html?area=' + encodeURIComponent(p.area) + '">كل وحدات ' + esc(p.area) + '</a></div><div class="grid g3" id="similar"></div></section>';
    var mainImg = document.getElementById("mainImg");
    root.querySelectorAll(".thumbs button").forEach(function (b) {
      b.addEventListener("click", function () {
        mainImg.src = b.getAttribute("data-src");
        root.querySelectorAll(".thumbs button").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
      });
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
          finishing: val("finishing"), delivery: val("delivery"),
          contact_name: val("contact_name"), contact_phone: val("contact_phone"),
          description: val("description"), images: urls, status: "published"
        };
        var row = await API.create(payload);
        form.style.display = "none";
        var done = document.getElementById("doneBox");
        if (done) {
          done.style.display = "block";
          done.innerHTML = '<h3>إعلانك اتنشر ✅</h3><p style="margin:8px 0 14px">أي حد يبحث باسم المنطقة هيلاقي إعلانك. تقدر تحذفه في أي وقت من صفحة «وحداتي».</p>' +
            '<a class="btn p" href="property.html?id=' + encodeURIComponent(row.id) + '">شوف إعلانك</a> ' +
            '<a class="btn o" href="my-listings.html">وحداتي</a>';
        }
      } catch (err) {
        setStatus("حصلت مشكلة: " + err.message, true);
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  /* ---------------- my listings ---------------- */
  async function initMine() {
    var box = document.getElementById("mineList");
    if (!box) return;
    var s = await API.Auth.current();
    if (!s) { box.innerHTML = '<div class="empty">لازم تدخل الأول.<br><a class="btn p" style="margin-top:12px" href="login.html?next=my-listings.html">دخول / تسجيل</a></div>'; return; }
    var me = document.getElementById("meEmail");
    if (me) me.textContent = s.user.email || "";
    var items = [];
    try { items = await API.mine(); } catch (e) { box.innerHTML = '<div class="empty">تعذر تحميل إعلاناتك: ' + esc(e.message) + '</div>'; return; }
    if (!items.length) {
      box.innerHTML = '<div class="empty">مفيش إعلانات لسه.<br><a class="btn p" style="margin-top:12px" href="add-listing.html">أضف وحدتك الأولى</a></div>';
      return;
    }
    box.innerHTML = '<div class="grid g3">' + items.map(function (p) {
      return '<div style="display:flex;flex-direction:column;gap:8px">' + cardHtml(p) +
        '<button class="btn o sm" data-del="' + esc(p.id) + '">حذف الإعلان</button></div>';
    }).join("") + '</div>';
    box.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", async function () {
        if (!confirm("متأكد إنك عايز تحذف الإعلان؟ الخطوة دي مش بترجع.")) return;
        b.disabled = true; b.textContent = "بنحذف…";
        try { await API.remove(b.getAttribute("data-del")); initMine(); }
        catch (e) { alert("تعذر الحذف: " + e.message); b.disabled = false; b.textContent = "حذف الإعلان"; }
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

  document.addEventListener("DOMContentLoaded", async function () {
    initNav();
    wireSite();
    var page = document.body.getAttribute("data-page") || "";
    var isDetail = !!document.getElementById("detailRoot");
    try {
      if (page === "home" || page === "index.html") await initHome();
      else if (page === "login") await initLogin();
      else if (page === "add") await initAdd();
      else if (page === "mine") await initMine();
      else if (page === "detail" || (page === "properties.html" && isDetail)) await initDetail();
      else if (page === "listings" || page === "properties.html") await initListings();
    } catch (e) { console.error(e); }
    await initAuthSlot();
    wireSite();
  });
})();
