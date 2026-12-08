/* طبقة Supabase (Auth + REST + Storage) من غير أي مكتبات خارجية */
(function () {
  var cfg = window.SUPABASE_CONFIG || {};
  var BASE = (cfg.url || "").replace(/\/$/, "");
  var KEY = cfg.anonKey || "";
  var enabled = !!(BASE && KEY);
  var BUCKET = "listing-images";
  var SKEY = "aqar_session_v1";

  function session() {
    try { return JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) { return null; }
  }
  function saveSession(s) {
    if (s) localStorage.setItem(SKEY, JSON.stringify(s));
    else localStorage.removeItem(SKEY);
  }
  function authHeaders(extra) {
    var s = session();
    var h = { apikey: KEY, Authorization: "Bearer " + ((s && s.access_token) || KEY) };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  async function authFetch(path, opts) {
    opts = opts || {};
    var r = await fetch(BASE + "/auth/v1/" + path, {
      method: opts.method || "POST",
      headers: Object.assign({ apikey: KEY, "Content-Type": "application/json" }, opts.headers || {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var text = await r.text();
    var data = text ? JSON.parse(text) : null;
    if (!r.ok) {
      var msg = (data && (data.msg || data.message || data.error_description || data.error)) || ("auth " + r.status);
      throw new Error(msg);
    }
    return data;
  }
  function toSession(d) {
    if (!d || !d.access_token) return null;
    var s = {
      access_token: d.access_token,
      refresh_token: d.refresh_token,
      expires_at: Date.now() + ((d.expires_in || 3600) * 1000) - 30000,
      user: { id: d.user && d.user.id, email: d.user && d.user.email }
    };
    saveSession(s);
    return s;
  }

  var Auth = {
    session: session,
    async signup(email, password, fullName) {
      if (!enabled) throw new Error("not configured");
      var d = await authFetch("signup", { body: { email: email, password: password, data: { full_name: fullName || "" } } });
      if (d.access_token) return toSession(d);
      /* لو تأكيد الإيميل مفعّل: مفيش جلسة، لازم يدخل بعد التأكيد */
      return { needsConfirm: true };
    },
    async login(email, password) {
      if (!enabled) throw new Error("not configured");
      var d = await authFetch("token?grant_type=password", { body: { email: email, password: password } });
      return toSession(d);
    },
    async logout() {
      var s = session();
      saveSession(null);
      if (s && enabled) { try { await authFetch("logout", { headers: { Authorization: "Bearer " + s.access_token } }); } catch (e) {} }
    },
    async current() {
      var s = session();
      if (!s || !enabled) return null;
      if (Date.now() > (s.expires_at || 0) && s.refresh_token) {
        try {
          var d = await authFetch("token?grant_type=refresh_token", { body: { refresh_token: s.refresh_token } });
          s = toSession(d);
        } catch (e) { saveSession(null); return null; }
      }
      return s;
    }
  };

  async function rest(path, opts) {
    opts = opts || {};
    var r = await fetch(BASE + "/rest/v1/" + path, {
      method: opts.method || "GET",
      headers: authHeaders(opts.headers),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var text = await r.text();
    if (!r.ok) throw new Error("api " + r.status + ": " + text.slice(0, 300));
    return { data: text ? JSON.parse(text) : null, range: r.headers.get("content-range") };
  }

  function buildQuery(o) {
    var q = ["select=*"];
    if (o.purpose) q.push("purpose=eq." + encodeURIComponent(o.purpose));
    if (o.type) q.push("type=eq." + encodeURIComponent(o.type));
    if (o.area) {
      var t = "*" + o.area.trim() + "*";
      q.push("or=(" + encodeURIComponent("area.ilike." + t + ",city.ilike." + t) + ")");
    }
    if (o.maxPrice) q.push("price=lte." + Number(o.maxPrice));
    if (o.minPrice) q.push("price=gte." + Number(o.minPrice));
    if (o.beds) q.push("beds=gte." + Number(o.beds));
    var sort = o.sort || "new";
    if (sort === "price-asc") q.push("order=price.asc");
    else if (sort === "price-desc") q.push("order=price.desc");
    else if (sort === "size") q.push("order=size.desc");
    else q.push("order=created_at.desc");
    q.push("limit=" + (o.limit || 60));
    return q.join("&");
  }

  async function list(o) {
    if (!enabled) throw new Error("not configured");
    var r = await rest("listings?" + buildQuery(o || {}), { headers: { Prefer: "count=exact" } });
    var total = 0, range = r.range || "";
    if (range.indexOf("/") > -1) total = Number(range.split("/")[1]) || 0;
    return { items: r.data || [], total: total };
  }
  async function getById(id) {
    if (!enabled) throw new Error("not configured");
    var r = await rest("listings?select=*&id=eq." + encodeURIComponent(id) + "&limit=1");
    return (r.data && r.data[0]) || null;
  }
  async function count() {
    if (!enabled) throw new Error("not configured");
    var r = await rest("listings?select=id&limit=1", { headers: { Prefer: "count=exact" } });
    var range = r.range || "";
    return range.indexOf("/") > -1 ? (Number(range.split("/")[1]) || 0) : 0;
  }
  async function create(payload) {
    if (!enabled) throw new Error("not configured");
    var s = await Auth.current();
    if (!s) throw new Error("signin required");
    payload.user_id = s.user.id;
    var r = await rest("listings", { method: "POST", body: payload, headers: { Prefer: "return=representation" } });
    return r.data && r.data[0];
  }
  async function mine() {
    if (!enabled) throw new Error("not configured");
    var s = await Auth.current();
    if (!s) return [];
    var r = await rest("listings?select=*&user_id=eq." + encodeURIComponent(s.user.id) + "&order=created_at.desc&limit=100");
    return r.data || [];
  }
  async function remove(id) {
    if (!enabled) throw new Error("not configured");
    var s = await Auth.current();
    if (!s) throw new Error("signin required");
    await rest("listings?id=eq." + encodeURIComponent(id) + "&user_id=eq." + encodeURIComponent(s.user.id), { method: "DELETE" });
    return true;
  }

  function compress(file, maxDim, quality) {
    maxDim = maxDim || 1400; quality = quality || 0.82;
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight;
        var scale = Math.min(1, maxDim / Math.max(w, h));
        var cw = Math.round(w * scale), ch = Math.round(h * scale);
        var c = document.createElement("canvas");
        c.width = cw; c.height = ch;
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, 0, 0, cw, ch);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? resolve(b) : reject(new Error("compress failed")); }, "image/jpeg", quality);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("image read failed")); };
      img.src = url;
    });
  }
  async function uploadImage(file) {
    if (!enabled) throw new Error("not configured");
    var s = await Auth.current();
    if (!s) throw new Error("signin required");
    var blob = await compress(file);
    var rand = Math.random().toString(36).slice(2, 10);
    var path = s.user.id + "/" + Date.now() + "-" + rand + ".jpg";
    var r = await fetch(BASE + "/storage/v1/object/" + BUCKET + "/" + path, {
      method: "POST",
      headers: { apikey: KEY, Authorization: "Bearer " + s.access_token, "Content-Type": "image/jpeg", "cache-control": "31536000" },
      body: blob
    });
    if (!r.ok) throw new Error("upload " + r.status + ": " + (await r.text()).slice(0, 200));
    return BASE + "/storage/v1/object/public/" + BUCKET + "/" + path;
  }

  window.API = {
    enabled: enabled,
    Auth: Auth,
    list: list, getById: getById, count: count,
    create: create, mine: mine, remove: remove,
    uploadImage: uploadImage, compress: compress
  };
})();
