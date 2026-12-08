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
    var h = { apikey: KEY, "Content-Type": "application/json", Authorization: "Bearer " + ((s && s.access_token) || KEY) };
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
    if (o.furnished === "1") q.push("furnished=eq.true");
    else if (o.furnished === "0") q.push("furnished=eq.false");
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
    payload.status = 'pending';
    var cName = payload.contact_name || "", cPhone = payload.contact_phone || "";
    delete payload.contact_name; delete payload.contact_phone;
    var r = await rest("listings", { method: "POST", body: payload, headers: { Prefer: "return=representation" } });
    var row = r.data && r.data[0];
    if (row && (cName || cPhone) && window.API && window.API.saveContact) {
      try { await window.API.saveContact(row.id, s.user.id, cName, cPhone); } catch (e) { console.warn(e.message); }
    }
    return row;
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
  function stamp(blob) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(blob);
      var img = new Image();
      img.onload = function () {
        try {
          var c = document.createElement("canvas");
          c.width = img.naturalWidth;
          c.height = img.naturalHeight;
          var ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0);
          var w = c.width, h = c.height;
          var fs = Math.max(14, Math.round(w * 0.026));
          ctx.font = "700 " + fs + "px system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif";
          ctx.textBaseline = "alphabetic";
          var label = "الواحة للعقارات";
          var pad = Math.round(fs * 0.7);
          var tw = ctx.measureText(label).width;
          var bx = pad;
          var by = h - pad;
          ctx.globalAlpha = 0.5;
          ctx.fillStyle = "#0d2b47";
          ctx.fillRect(bx - Math.round(pad * 0.5), by - fs * 1.25, tw + pad, fs * 1.6);
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = "#ffffff";
          ctx.fillText(label, bx, by - Math.round(fs * 0.15));
          ctx.globalAlpha = 1;
          URL.revokeObjectURL(url);
          c.toBlob(function (b) { resolve(b || blob); }, "image/jpeg", 0.9);
        } catch (e) {
          URL.revokeObjectURL(url);
          resolve(blob);
        }
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(blob); };
      img.src = url;
    });
  }
  async function uploadImage(file) {
    if (!enabled) throw new Error("not configured");
    var s = await Auth.current();
    if (!s) throw new Error("signin required");
    var blob = await compress(file);
    blob = await stamp(blob);
    var rand = Math.random().toString(36).slice(2, 10);
    var path = s.user.id + "/" + Date.now() + "-" + rand + ".jpg";
    var r = await fetch(BASE + "/storage/v1/object/" + BUCKET + "/" + path, {
      method: "POST",
      headers: { apikey: KEY, "Content-Type": "application/json", Authorization: "Bearer " + s.access_token, "Content-Type": "image/jpeg", "cache-control": "31536000" },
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

/* ===== نسبة الموقع / الصفقات ===== */
(function () {
  var cfg = window.SUPABASE_CONFIG || {};
  var BASE = (cfg.url || "").replace(/\/$/, "");
  var KEY = cfg.anonKey || "";
  function token() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem("aqar_session_v1") || "null"); } catch (e) {}
    return (s && s.access_token) || KEY;
  }
  function hdr(extra) {
    var h = { apikey: KEY, "Content-Type": "application/json", Authorization: "Bearer " + token() };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }
  async function rest(path, opts) {
    opts = opts || {};
    var r = await fetch(BASE + "/rest/v1/" + path, {
      method: opts.method || "GET", headers: hdr(opts.headers),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var t = await r.text();
    if (!r.ok) throw new Error("api " + r.status + ": " + t.slice(0, 250));
    return t ? JSON.parse(t) : null;
  }
  if (!window.API) window.API = {};
  window.API.getCommissionRate = async function () {
    if (!BASE || !KEY) throw new Error("not configured");
    var rows = await rest("app_settings?key=eq.commission_rate&limit=1");
    var v = rows && rows[0] ? Number(rows[0].value) : 1;
    return isFinite(v) ? v : 1;
  };
  window.API.createDeal = async function (d) {
    if (!BASE || !KEY) throw new Error("not configured");
    var rows = await rest("deals", { method: "POST", body: d, headers: { Prefer: "return=representation" } });
    return rows && rows[0];
  };
  window.API.myDeals = async function () {
    if (!BASE || !KEY) throw new Error("not configured");
    var s = null;
    try { s = JSON.parse(localStorage.getItem("aqar_session_v1") || "null"); } catch (e) {}
    if (!s) return [];
    return await rest("deals?select=*&seller_id=eq." + encodeURIComponent(s.user.id) + "&order=created_at.desc&limit=200");
  };
  window.API.updateDeal = async function (id, patch) {
    if (!BASE || !KEY) throw new Error("not configured");
    var rows = await rest("deals?id=eq." + encodeURIComponent(id), { method: "PATCH", body: patch, headers: { Prefer: "return=representation" } });
    return rows && rows[0];
  };
})();

/* ===== فواتير / لوحة صاحب الموقع ===== */
(function () {
  var cfg = window.SUPABASE_CONFIG || {};
  var BASE = (cfg.url || "").replace(/\/$/, "");
  var KEY = cfg.anonKey || "";
  function tok() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem("aqar_session_v1") || "null"); } catch (e) {}
    return { t: (s && s.access_token) || KEY, uid: s && s.user && s.user.id };
  }
  async function rest(path, opts) {
    opts = opts || {};
    var t = tok();
    var r = await fetch(BASE + "/rest/v1/" + path, {
      method: opts.method || "GET",
      headers: Object.assign({ apikey: KEY, "Content-Type": "application/json", Authorization: "Bearer " + t.t }, opts.headers || {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var txt = await r.text();
    if (!r.ok) throw new Error("api " + r.status + ": " + txt.slice(0, 250));
    return txt ? JSON.parse(txt) : null;
  }
  window.API.getDeal = async function (id) {
    var rows = await rest("deals?select=*&id=eq." + encodeURIComponent(id) + "&limit=1");
    return rows && rows[0];
  };
  window.API.isAdmin = async function () {
    var t = tok();
    if (!t.uid) return false;
    try {
      var rows = await rest("app_admins?select=user_id&user_id=eq." + encodeURIComponent(t.uid));
      return !!(rows && rows.length);
    } catch (e) { return false; }
  };
  window.API.allDeals = async function () {
    return await rest("deals?select=*&order=created_at.desc&limit=500");
  };
})();

/* ===== مراجعة الإعلانات (صاحب الموقع) ===== */
(function () {
  var cfg = window.SUPABASE_CONFIG || {};
  var BASE = (cfg.url || "").replace(/\/$/, "");
  var KEY = cfg.anonKey || "";
  function tok() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem("aqar_session_v1") || "null"); } catch (e) {}
    return (s && s.access_token) || KEY;
  }
  async function rest(path, opts) {
    opts = opts || {};
    var r = await fetch(BASE + "/rest/v1/" + path, {
      method: opts.method || "GET",
      headers: Object.assign({ apikey: KEY, "Content-Type": "application/json", Authorization: "Bearer " + tok() }, opts.headers || {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var t = await r.text();
    if (!r.ok) throw new Error("api " + r.status + ": " + t.slice(0, 250));
    return t ? JSON.parse(t) : null;
  }
  window.API.adminListings = async function (status) {
    return await rest("listings?select=*&status=eq." + encodeURIComponent(status) + "&order=created_at.desc&limit=200");
  };
  window.API.setListingStatus = async function (id, status, reason) {
    return await rest("listings?id=eq." + encodeURIComponent(id), {
      method: "PATCH",
      body: { status: status, rejection_reason: reason || null, reviewed_at: new Date().toISOString() },
      headers: { Prefer: "return=representation" }
    });
  };
})();


/* ===== شات بين البائع والمشتري + قفل أرقام التواصل ===== */
(function () {
  var cfg = window.SUPABASE_CONFIG || {};
  var BASE = (cfg.url || "").replace(/\/$/, "");
  var KEY = cfg.anonKey || "";
  function sess() { try { return JSON.parse(localStorage.getItem("aqar_session_v1") || "null"); } catch (e) { return null; } }
  function tok() { var s = sess(); return (s && s.access_token) || KEY; }
  function uid() { var s = sess(); return (s && s.user && s.user.id) || null; }
  async function rest(path, opts) {
    opts = opts || {};
    var r = await fetch(BASE + "/rest/v1/" + path, {
      method: opts.method || "GET",
      headers: Object.assign({ apikey: KEY, "Content-Type": "application/json", Authorization: "Bearer " + tok() }, opts.headers || {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var t = await r.text();
    if (!r.ok) throw new Error("api " + r.status + ": " + t.slice(0, 250));
    return t ? JSON.parse(t) : null;
  }
  window.API.uid = uid;
  window.API.getContact = async function (listingId) {
    if (!listingId) return null;
    var rows = await rest("listing_contacts?select=contact_name,contact_phone&listing_id=eq." + encodeURIComponent(listingId) + "&limit=1");
    return (rows && rows[0]) || null;
  };
  window.API.saveContact = async function (listingId, ownerId, name, phone) {
    if (!name && !phone) return null;
    var rows = await rest("listing_contacts?on_conflict=listing_id", {
      method: "POST",
      body: { listing_id: listingId, owner_id: ownerId, contact_name: name || null, contact_phone: phone || null },
      headers: { Prefer: "resolution=merge-duplicates,return=representation" }
    });
    return rows && rows[0];
  };
  window.API.startConversation = async function (listingId, sellerId) {
    var me = uid();
    if (!me) throw new Error("signin required");
    if (!sellerId) throw new Error("الإعلان ده للعرض بس");
    var rows = await rest("conversations?on_conflict=listing_id,buyer_id", {
      method: "POST",
      body: { listing_id: listingId, seller_id: sellerId, buyer_id: me },
      headers: { Prefer: "resolution=merge-duplicates,return=representation" }
    });
    return rows && rows[0];
  };
  window.API.myConversations = async function () {
    var me = uid(); if (!me) return [];
    return await rest("conversations?select=*,listing:listings(title,area,price,images)&or=(seller_id.eq." + me + ",buyer_id.eq." + me + ")&order=last_message_at.desc&limit=100");
  };
  window.API.saveSearch = async function (q) {
    var me = uid(); if (!me) throw new Error("signin required");
    var body = {
      user_id: me, area: q.area || null, purpose: q.purpose || null, type: q.type || null,
      min_price: q.minPrice || null, max_price: q.maxPrice || null,
      min_size: q.minSize || null, beds: q.beds ? Number(q.beds) : null
    };
    var rows = await rest("saved_searches", { method: "POST", body: body, headers: { Prefer: "return=representation" } });
    return rows && rows[0];
  };
  window.API.mySearches = async function () {
    var me = uid(); if (!me) return [];
    return await rest("saved_searches?user_id=eq." + me + "&order=created_at.desc");
  };
  window.API.deleteSearch = async function (id) {
    return await rest("saved_searches?id=eq." + encodeURIComponent(id), { method: "DELETE" });
  };
  window.API.myNotifications = async function () {
    var me = uid(); if (!me) return [];
    return await rest("notifications?user_id=eq." + me + "&order=created_at.desc&limit=50");
  };
  window.API.unreadCount = async function () {
    var me = uid(); if (!me) return 0;
    try { var rows = await rest("notifications?user_id=eq." + me + "&read_at=is.null&select=id"); return (rows || []).length; } catch (e) { return 0; }
  };
  window.API.markNotificationsRead = async function () {
    var me = uid(); if (!me) return;
    try { await rest("notifications?user_id=eq." + me + "&read_at=is.null", { method: "PATCH", body: { read_at: new Date().toISOString() } }); } catch (e) {}
  };
  window.API.trackView = async function (id) {
    try { return await rest("rpc/track_view", { method: "POST", body: { lid: id } }); } catch (e) { return 0; }
  };
  window.API.viewCounts = async function (ids) {
    if (!ids || !ids.length) return {};
    try {
      var rows = await rest("rpc/listing_view_counts", { method: "POST", body: { lids: ids } });
      var out = {};
      (rows || []).forEach(function (r) { out[r.listing_id] = { views: Number(r.views) || 0, last: r.last_view_at || null }; });
      return out;
    } catch (e) { return {}; }
  };
  window.API.touchPresence = async function () {
    try { await rest("rpc/touch_presence", { method: "POST", body: {} }); } catch (e) {}
  };
  window.API.sellerPublic = async function (uidv) {
    try { var rows = await rest("rpc/seller_public", { method: "POST", body: { p_uid: uidv } }); return (rows && rows[0]) || null; } catch (e) { return null; }
  };
  window.API.updateListing = async function (id, patch) {
    var rows = await rest("listings?id=eq." + encodeURIComponent(id), { method: "PATCH", body: patch, headers: { Prefer: "return=representation" } });
    return rows && rows[0];
  };
  window.API.renewListing = async function (id) {
    var d = new Date(Date.now() + 30 * 86400000).toISOString();
    return await rest("listings?id=eq." + encodeURIComponent(id), { method: "PATCH", body: { expires_at: d }, headers: { Prefer: "return=representation" } });
  };
  window.API.createOffer = async function (listingId, sellerId, amount, message) {
    var me = uid(); if (!me) throw new Error("signin required");
    var rows = await rest("offers", { method: "POST", body: { listing_id: listingId, seller_id: sellerId, buyer_id: me, amount: amount, message: message || null }, headers: { Prefer: "return=representation" } });
    return rows && rows[0];
  };
  window.API.myOffersAsSeller = async function () {
    var me = uid(); if (!me) return [];
    return await rest("offers?select=*,listing:listings(title,area)&seller_id=eq." + me + "&order=created_at.desc&limit=100");
  };
  window.API.myOffersAsBuyer = async function () {
    var me = uid(); if (!me) return [];
    return await rest("offers?select=*,listing:listings(title,area)&buyer_id=eq." + me + "&order=created_at.desc&limit=100");
  };
  window.API.acceptOffer = async function (id) {
    return await rest("rpc/accept_offer", { method: "POST", body: { p_offer: id } });
  };
  window.API.rejectOffer = async function (id) {
    return await rest("offers?id=eq." + encodeURIComponent(id), { method: "PATCH", body: { status: "rejected", decided_at: new Date().toISOString() }, headers: { Prefer: "return=representation" } });
  };
  window.API.setVerified = async function (id, on) {
    return await rest("listings?id=eq." + encodeURIComponent(id), { method: "PATCH", body: { verified: !!on }, headers: { Prefer: "return=representation" } });
  };
  window.API.getPaymentSettings = async function () {
    var rows = await rest("payment_settings?select=key,value");
    var o = {};
    (rows || []).forEach(function (r) { o[r.key] = r.value; });
    return o;
  };
  window.API.availability = async function (lid) {
    return await rest("seller_availability?select=weekday,from_time,to_time&listing_id=eq." + encodeURIComponent(lid) + "&order=weekday.asc");
  };
  window.API.saveAvailability = async function (lid, rows) {
    await rest("seller_availability?listing_id=eq." + encodeURIComponent(lid), { method: "DELETE" });
    if (!rows.length) return [];
    return await rest("seller_availability", { method: "POST", body: rows, headers: { Prefer: "return=representation" } });
  };
  window.API.takenViewings = async function (lid) {
    return await rest("taken_viewings?select=starts_at&listing_id=eq." + encodeURIComponent(lid));
  };
  window.API.bookViewing = async function (lid, iso) {
    return await rest("rpc/book_viewing", { method: "POST", body: { p_listing: lid, p_starts_at: iso } });
  };
  window.API.myViewings = async function () {
    return await rest("viewings?select=*,listing:listings(title)&order=starts_at.asc");
  };
  window.API.setViewingStatus = async function (id, st) {
    return await rest("rpc/set_viewing_status", { method: "POST", body: { p_id: id, p_status: st } });
  };
  window.API.myBuyerDeals = async function () {
    var s = await window.API.Auth.current();
    if (!s) return [];
    return await rest("deals?select=id,invoice_no,listing_id,listing_title,seller_id,sale_price,commission_amount,status,created_at&buyer_id=eq." + encodeURIComponent(s.user.id) + "&order=created_at.desc");
  };
  window.API.myReviews = async function () {
    var s = await window.API.Auth.current();
    if (!s) return [];
    return await rest("seller_reviews?select=id,deal_id,rating,comment,created_at&buyer_id=eq." + encodeURIComponent(s.user.id));
  };
  window.API.rateSeller = async function (b) {
    return await rest("seller_reviews", { method: "POST", body: b, headers: { Prefer: "return=representation" } });
  };
  window.API.sellerRating = async function (sellerId) {
    var rows = await rest("rpc/seller_rating", { method: "POST", body: { p_seller: sellerId } });
    var r = (rows && rows[0]) || { avg_rating: 0, reviews: 0 };
    return { avg: Number(r.avg_rating) || 0, count: Number(r.reviews) || 0 };
  };
  window.API.sellerReviews = async function (sellerId, limit) {
    return await rest("seller_reviews_public?select=rating,comment,created_at,buyer_name&seller_id=eq." + encodeURIComponent(sellerId) + "&order=created_at.desc&limit=" + (limit || 5));
  };
  window.API.wantedPosts = async function () {
    return await rest("wanted_posts_public?select=*&status=eq.open&order=created_at.desc&limit=60");
  };
  window.API.createWanted = async function (b) {
    return await rest("wanted_posts", { method: "POST", body: b, headers: { Prefer: "return=representation" } });
  };
  window.API.closeWanted = async function (id) {
    return await rest("wanted_posts?id=eq." + encodeURIComponent(id), { method: "PATCH", body: { status: "closed" }, headers: { Prefer: "return=representation" } });
  };
  window.API.uploadOwnershipDoc = async function (file, listingId) {
    var me = uid(); if (!me) throw new Error("signin required");
    var blob = await window.API.compress(file, 1800, 0.85);
    var path = me + "/" + listingId + "-" + Date.now() + ".jpg";
    var r = await fetch(BASE + "/storage/v1/object/ownership-docs/" + path, {
      method: "POST",
      headers: { apikey: KEY, Authorization: "Bearer " + tok(), "Content-Type": "image/jpeg" },
      body: blob
    });
    if (!r.ok) throw new Error("upload " + r.status + ": " + (await r.text()).slice(0, 200));
    return path;
  };
  window.API.submitOwnershipDoc = async function (listingId, path, note) {
    return await rest("ownership_docs", { method: "POST", body: { listing_id: listingId, file_path: path, note: note || null }, headers: { Prefer: "return=representation" } });
  };
  window.API.sellerStats = async function () {
    var rows = await rest("rpc/seller_listing_stats", { method: "POST", body: {} });
    var o = {};
    (rows || []).forEach(function (r) { o[r.listing_id] = { views: Number(r.views) || 0, contacts: Number(r.contacts) || 0 }; });
    return o;
  };
  window.API.myOwnershipDocs = async function () {
    return await rest("ownership_docs?select=id,listing_id,status,note,review_note,created_at&order=created_at.desc");
  };
  window.API.adminOwnershipDocs = async function () {
    return await rest("ownership_docs?select=*,listing:listings(title,area)&order=created_at.desc&limit=100");
  };
  window.API.decideOwnershipDoc = async function (id, st, note) {
    return await rest("rpc/decide_ownership_doc", { method: "POST", body: { p_id: id, p_status: st, p_note: note || null } });
  };
  window.API.ownershipDocUrl = async function (p) {
    if (!p) return "";
    var r = await fetch(BASE + "/storage/v1/object/sign/ownership-docs/" + p, {
      method: "POST",
      headers: { apikey: KEY, "Content-Type": "application/json", Authorization: "Bearer " + tok() },
      body: JSON.stringify({ expiresIn: 3600 })
    });
    if (!r.ok) throw new Error("sign " + r.status);
    var j = await r.json();
    return BASE + "/storage/v1" + (j.signedURL || j.signedUrl || "");
  };
  window.API.promotionPackages = async function () {
    return await rest("promotion_packages?select=*&order=sort.asc");
  };
  window.API.activePromotions = async function () {
    var rows = await rest("active_promotions?select=listing_id,until");
    var o = {};
    (rows || []).forEach(function (r) { o[r.listing_id] = r.until; });
    return o;
  };
  window.API.requestPromotion = async function (b) {
    return await rest("promotions", { method: "POST", body: b, headers: { Prefer: "return=representation" } });
  };
  window.API.myPromotions = async function () {
    return await rest("promotions?select=*,listing:listings(title)&order=created_at.desc&limit=50");
  };
  window.API.pendingPromotions = async function () {
    return await rest("promotions?select=*,listing:listings(title,area)&status=eq.pending&order=created_at.asc");
  };
  window.API.decidePromotion = async function (id, approve) {
    return await rest("rpc/decide_promotion", { method: "POST", body: { p_id: id, p_approve: !!approve } });
  };
  window.API.savePackage = async function (id, patch) {
    return await rest("promotion_packages?id=eq." + encodeURIComponent(id), { method: "PATCH", body: patch, headers: { Prefer: "return=representation" } });
  };
  window.API.uploadProof = async function (file) {
    var me = uid(); if (!me) throw new Error("signin required");
    var blob = await window.API.compress(file, 1600, 0.85);
    var path = me + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
    var r = await fetch(BASE + "/storage/v1/object/transfer-proofs/" + path, {
      method: "POST",
      headers: { apikey: KEY, "Content-Type": "application/json", Authorization: "Bearer " + tok(), "Content-Type": "image/jpeg" },
      body: blob
    });
    if (!r.ok) throw new Error("upload " + r.status + ": " + (await r.text()).slice(0, 200));
    return path;
  };
  window.API.proofSignedUrl = async function (p) {
    if (!p) return "";
    var path = String(p);
    var i = path.indexOf("/transfer-proofs/");
    if (i > -1) path = path.slice(i + "/transfer-proofs/".length);
    var r = await fetch(BASE + "/storage/v1/object/sign/transfer-proofs/" + path, {
      method: "POST",
      headers: { apikey: KEY, "Content-Type": "application/json", Authorization: "Bearer " + tok() },
      body: JSON.stringify({ expiresIn: 3600 })
    });
    if (!r.ok) throw new Error("sign " + r.status);
    var j = await r.json();
    var u = j.signedURL || j.signedUrl || "";
    return BASE + "/storage/v1" + u.replace(/^\/storage\/v1/, "");
  };
  window.API.submitProof = async function (dealId, url) {
    return await rest("rpc/submit_transfer_proof", { method: "POST", body: { p_deal: dealId, p_url: url } });
  };
  window.API.allConversations = async function () {
    return await rest("conversations?select=*,listing:listings(title,area)&order=last_message_at.desc&limit=200");
  };
  window.API.getConversation = async function (id) {
    var rows = await rest("conversations?select=*,listing:listings(title,area,price,images)&id=eq." + encodeURIComponent(id) + "&limit=1");
    return (rows && rows[0]) || null;
  };
  window.API.messages = async function (convId) {
    return await rest("messages?select=id,sender_id,body,created_at&conversation_id=eq." + encodeURIComponent(convId) + "&order=created_at.asc&limit=300");
  };
  window.API.sendMessage = async function (convId, body) {
    var me = uid(); if (!me) throw new Error("signin required");
    var rows = await rest("messages", { method: "POST", body: { conversation_id: convId, sender_id: me, body: body }, headers: { Prefer: "return=representation" } });
    return rows && rows[0];
  };
})();
