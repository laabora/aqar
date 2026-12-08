/* approximate area coordinates for the map (no API key needed) */
(function () {
  var AREAS = {
    "التجمع الخامس": [30.0086, 31.4913],
    "القاهرة الجديدة": [30.0300, 31.4700],
    "مدينتي": [30.0900, 31.6100],
    "الشيخ زايد": [30.0167, 30.9800],
    "6 أكتوبر": [29.9400, 30.9200],
    "المعادي": [29.9600, 31.2500],
    "مدينة نصر": [30.0600, 31.3300],
    "الدقي": [30.0380, 31.2100],
    "العلمين الجديدة": [30.8300, 28.9500],
    "الطريق الصحراوي": [30.2000, 30.5000],
    "سموحة": [31.2200, 29.9500]
  };
  var CITIES = {
    "القاهرة": [30.0444, 31.2357],
    "الجيزة": [30.0131, 31.2089],
    "الإسكندرية": [31.2001, 29.9187],
    "الساحل الشمالي": [30.9000, 28.5000]
  };
  function hash(s) {
    var h = 0;
    s = String(s || "");
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function coordsFor(area, city, id) {
    var base = AREAS[area] || CITIES[city] || CITIES["القاهرة"];
    var h = hash(id || area || "");
    var dLat = (((h % 200) - 100) / 100) * 0.011;
    var dLng = ((((h >> 8) % 200) - 100) / 100) * 0.011;
    return [base[0] + dLat, base[1] + dLng];
  }
  window.GEO = { coordsFor: coordsFor, areas: AREAS };
})();
