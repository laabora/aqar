/* English version of the site UI. Arabic stays the default; nothing here runs unless the visitor switches to English. */
(function () {
  var D = {
    /* ---------- shell / nav / footer ---------- */
    "الرئيسية": "Home",
    "الوحدات": "Properties",
    "قدّر سعرك": "Price estimator",
    "المزيد": "More",
    "المفضلة": "Favorites",
    "تنبيهاتي": "My alerts",
    "رسايلي": "Messages",
    "وحداتي": "My listings",
    "أضف وحدة": "Add a listing",
    "خدماتنا": "Services",
    "مقالات عقارية": "Articles",
    "عن الشركة": "About us",
    "تواصل معنا": "Contact us",
    "وحدات للبيع": "For sale",
    "وحدات للإيجار": "For rent",
    "مطلوب وحدة": "Wanted",
    "كل الوحدات": "All properties",
    "جميع الحقوق محفوظة": "All rights reserved",
    "الموقع": "Site",
    "روابط": "Links",
    "تواصل": "Contact",
    "السبت إلى الخميس، من 10 صباحًا إلى 7 مساءً": "Saturday to Thursday, 10am to 7pm",
    "الواحة للعقارات": "Al Waha Real Estate",
    "الواحة للعقارات | شقق وفيلات ومكاتب للبيع والإيجار في مصر": "Al Waha Real Estate | Apartments, villas and offices for sale and rent in Egypt",
    "بيع وشراء وتأجير وإدارة العقارات. بنمشي معاك من أول المعاينة لحد تسليم المفتاح وتوثيق العقد.": "Buying, selling, renting and property management. We stay with you from the first viewing to the handover and the registered contract.",
    "بيع · شراء · إيجار · إدارة أملاك": "Sales · Purchases · Rentals · Property management",
    "بحث": "Search",
    "ابحث عن وحدة": "Search for a property",
    "المنطقة": "Area",
    "نوع الوحدة": "Property type",
    "الغرض": "Purpose",
    "الترتيب": "Sort",
    "الأحدث": "Newest",
    "الأقل سعرًا": "Lowest price",
    "الأعلى سعرًا": "Highest price",
    "الأكبر مساحة": "Largest size",
    "أي سعر": "Any price",
    "أي عدد": "Any",
    "الكل": "All",
    "أقل من 3 مليون": "Under 3 million",
    "3 - 6 مليون": "3 - 6 million",
    "6 - 10 مليون": "6 - 10 million",
    "أكتر من 10 مليون": "Over 10 million",
    "أقل عدد غرف": "Minimum bedrooms",
    "2 غرف وأكتر": "2 bedrooms or more",
    "3 غرف وأكتر": "3 bedrooms or more",
    "4 غرف وأكتر": "4 bedrooms or more",
    "الفرش": "Furnishing",
    "فاضية": "Unfurnished",
    "مفروشة": "Furnished",
    "للبيع": "For sale",
    "للإيجار": "For rent",
    "شقة": "Apartment",
    "فيلا": "Villa",
    "تاون هاوس": "Townhouse",
    "شاليه": "Chalet",
    "مكتب": "Office",
    "محل": "Shop",
    "أرض": "Land",

    /* ---------- home ---------- */
    "تلاقي البيت اللي تستاهله، بسعر واضح وورق سليم": "Find the home you deserve, at a clear price with clean paperwork",
    "اتفرج على الوحدات": "Browse properties",
    "اعرض وحدتك": "List your property",
    "وحدات في كمبوندات ومناطق مختارة، بمواصفات مكتوبة وسعر واضح. بنعاين معاك، بنقارن، وبنمشي معاك لحد العقد والتوثيق.": "Units in selected compounds and districts, with written specifications and a clear price. We view them with you, compare them, and stay with you through the contract and registration.",
    "وحدات سكنية وإدارية وتجارية للإيجار، بعقود واضحة ومدد وتأمين متفق عليه.": "Residential, administrative and commercial units for rent, with clear contracts, agreed terms and deposits.",
    "أربع خدمات أساسية، وكل واحدة ليها فريق مسؤول ومتابعة مكتوبة.": "Four core services, each with its own team and written follow-up.",
    "تفاصيل الخدمات": "Service details",
    "أحدث الوحدات اللي أضفناها - اضغط على أي وحدة لتفاصيلها الكاملة": "Our latest listings - tap any property for the full details",
    "الوحدات المعروضة هنا أمثلة توضيحية للقالب": "The listings shown here are sample data for the template",
    "مناطق بنشتغل فيها": "Areas we cover",
    "اضغط على المنطقة تشوف الوحدات المتاحة فيها.": "Tap an area to see the properties available there.",
    "عدد الوحدات في كل منطقة بيتحدث تلقائيًا من بيانات الموقع.": "The number of units per area updates automatically from the site data.",
    "ليه تتعامل مع الواحة": "Why work with Al Waha",
    "ثلاث حاجات بتفرق فعلاً وقت الشراء أو البيع.": "Three things that really make a difference when buying or selling.",
    "سعر مبني على السوق": "A market-based price",
    "بنحسب السعر من صفقات قريبة في نفس المنطقة، مش من تقدير. وبنقولك لو السعر أعلى من قيمته.": "We price from recent deals in the same area, not from guesswork, and we tell you when a price is above its value.",
    "معلومات مكتوبة": "Everything in writing",
    "كل إعلان بيتراجع قبل ما ينشر، وفي صفحة الوحدة المساحة والتشطيب والسعر والرسوم مكتوبين. مفيش مفاجآت بعد التوقيع.": "Every listing is reviewed before it goes live, and each unit page states the size, finishing, price and fees. No surprises after signing.",
    "متابعة لحد التوثيق": "Follow-up through registration",
    "مراجعة العقد، الشهر العقاري، وتوصيل المرافق. بنمشي معاك لحد ما المفتاح يبقى في إيدك.": "Contract review, the land registry and utility connections. We stay with you until the key is in your hand.",
    "بنشتغل إزاي": "How we work",
    "خطوات الشغل معانا": "How we work with you",
    "من أول مكالمة لحد استلام الوحدة.": "From the first call to receiving the unit.",
    "مكالمة قصيرة": "A short call",
    "بتقولنا الميزانية والمنطقة وعدد الغرف، وبنرشح لك وحدات مناسبة.": "You tell us the budget, the area and the number of rooms, and we shortlist suitable units.",
    "بنروح الوحدة معاك": "We go to the unit with you",
    "بنحدد ميعاد ونزور الوحدات معاك، من غير أي مقابل أو التزام.": "We set an appointment and view the units with you, free and with no obligation.",
    "تفاوض وتعاقد": "Negotiation and contract",
    "بنفاوض على السعر وطريقة الدفع، وبنراجع العقد قبل التوقيع.": "We negotiate the price and payment terms and review the contract before you sign.",
    "تسليم وتوثيق": "Handover and registration",
    "متابعة الشهر العقاري والمرافق لحد التسليم الفعلي.": "We follow the land registry and utilities through to the actual handover.",
    "أسئلة شائعة": "Frequently asked questions",
    "أكتر حاجات بيتسألنا عليها قبل الشراء.": "The questions we hear most before a purchase.",
    "بتاخدوا عمولة قد إيه؟": "What is your commission?",
    "العمولة بتتحدد وتتكتب في الاتفاق قبل ما نبدأ، ومفيش أي مبلغ بيتطلب من غير اتفاق مكتوب.": "The commission is agreed and written down before we start. No amount is requested without a written agreement.",
    "المعاينة بفلوس؟": "Is there a fee for a viewing?",
    "لا، المعاينة والاستشارة مجانية ومن غير أي التزام. بتدفع بس لما تقرر تشتري أو تأجر.": "No. Viewings and the first consultation are free with no obligation. You pay only when you decide to buy or rent.",
    "بتساعدوا في التقسيط؟": "Do you help with instalments?",
    "أيوه، بنرشح لك وحدات بأنظمة تقسيط من المطورين أو البنوك، وبنوضح المقدم ومدة التقسيط والفوائد قبل أي التزام.": "Yes. We shortlist units with developer or bank instalment plans and explain the down payment, the term and the interest before any commitment.",
    "ممكن أبيع وحدتي عن طريقكم؟": "Can I sell my property through you?",
    "أيوه. بنعمل تقييم مجاني، وبنجهز الصور والإعلان، وبنتابع معاك المشاهدات والعروض.": "Yes. We do a free valuation, prepare the photos and the listing, and follow up the views and offers with you.",
    "إيه اللي بيتأكد قبل التعاقد؟": "What gets verified before the contract?",
    "الرخصة، ملكية البائع، حالة الوحدة، الرسوم المتأخرة، وكل البنود المالية في العقد. بنمشيها معاك خطوة بخطوة.": "The licence, the seller's ownership, the condition of the unit, any outstanding fees and every financial clause in the contract. We go through it with you step by step.",
    "بتشتغلوا في إيجار الوحدات كمان؟": "Do you handle rentals too?",
    "أيوه، سكني وإداري وتجاري. بنراجع العقد ونوضح مدة الإيجار والتأمين وزيادة الإيجار السنوية.": "Yes, residential, administrative and commercial. We review the contract and explain the term, the deposit and the annual increase.",
    "عندك سؤال عن وحدة أو محتاج تقييم لعقارك؟": "Have a question about a unit, or need a valuation?",
    "بنقيّم وحدتك بسعر السوق الحقيقي، وبنعرضها على مشترين جاهزين، وبنفاوض لحد أفضل سعر.": "We value your property at the real market price, present it to ready buyers and negotiate to the best price.",
    "بيع وإيجار": "Sale and rent",
    "وحدات مختارة": "Selected units",
    "وحدة في الكتالوج": "units in the catalogue",
    "بيع وشراء": "Buying and selling",
    "إدارة أملاك": "Property management",
    "بناخد بالنا من وحدتك: تحصيل الإيجار، الصيانة، والمستأجرين، بتقرير شهري.": "We look after your property: rent collection, maintenance and tenants, with a monthly report.",
    "استشارة قبل الشراء": "Advice before you buy",
    "دور بالمنطقة والميزانية على الوحدات المتاحة، وابدأ كلام مع صاحب الوحدة من صفحة الإعلان.": "Search by area and budget, then start a conversation with the owner from the listing page.",
    "صور وتسويق للوحدات وتقارير مشاهدات واتصالات، ومتابعة يومية مع المالك.": "Photos and marketing for units, view and contact reports, and daily follow-up with the owner.",
    "مراجعة ورق": "Paperwork review",
    "مراجعة العقد": "Contract review",
    "معاينة": "Viewing",
    "معاينة مجانية": "Free viewing",
    "متابعة": "Follow-up",
    "مقالات": "Articles",
    "قدّر سعر وحدتك": "Estimate your property price",
    "وحدات سكنية": "Residential units",

    /* ---------- properties list ---------- */
    "الوحدات المتاحة": "Available properties",
    "الوحدات المتاحة | الواحة للعقارات": "Available properties | Al Waha Real Estate",
    "اختار النوع والمنطقة والميزانية، والنتائج بتتحدث فورًا.": "Choose the type, area and budget, and the results update instantly.",
    "الميزانية (للبيع)": "Budget (for sale)",
    "ابحث بالمنطقة": "Search by area",
    "المواقع تقريبية على مستوى المنطقة، مش عنوان الوحدة بالظبط.": "Locations are approximate at area level, not the exact address of the unit.",
    "مفيش وحدات مطابقة للفلتر ده": "No properties match this filter",
    "جرّب توسّع الميزانية أو تغيّر المنطقة، أو شوف كل الوحدات المتاحة.": "Try widening the budget or changing the area, or see all available properties.",
    "شوف كل الوحدات": "See all properties",
    "احفظ البحث ده": "Save this search",
    "اعرض على الخريطة": "Show on the map",

    /* ---------- property detail ---------- */
    "الوحدة غير موجودة": "Property not found",
    "اختار وحدة من القائمة لعرض تفاصيلها.": "Pick a property from the list to see its details.",
    "تفاصيل الوحدة | الواحة للعقارات": "Property details | Al Waha Real Estate",

    /* ---------- estimate ---------- */
    "تقدير سعر": "Price estimate",
    "تقدير مبدئي": "Preliminary estimate",
    "قدّر سعر وحدتك | الواحة للعقارات": "Estimate your property price | Al Waha Real Estate",
    "اختار المنطقة واكتب المساحة، وهنعرضلك نطاق تقديري لسعر الوحدة، مبني على أسعار إعلانات معلنة في نفس المنطقة.": "Choose the area and enter the size, and we will show an indicative price range for the unit, based on advertised prices in the same area.",
    "المساحة (م²)": "Size (m²)",
    "احسب التقدير": "Calculate the estimate",

    /* ---------- favorites ---------- */
    "المفضلة | الواحة للعقارات": "Favorites | Al Waha Real Estate",
    "الوحدات اللي حفظتها. لو سعر وحدة نزل، هتلاقي علامة «نزل السعر» عليها.": "The properties you saved. If a price drops, you will see a \"price dropped\" badge on it.",
    "دوس على القلب في أي وحدة عشان تحفظها هنا وتتابع سعرها.": "Tap the heart on any property to save it here and follow its price.",
    "مفضلتك فاضية": "Your favorites are empty",

    /* ---------- login ---------- */
    "الإيميل": "Email",
    "الاسم": "Name",
    "الباسورد": "Password",
    "الباسورد (٦ حروف على الأقل)": "Password (6 characters minimum)",
    "اعمل الحساب": "Create the account",
    "الحساب بيخليك تنشر وحدتك وتتحكم في إعلاناتك.": "An account lets you publish your property and manage your listings.",
    "التسجيل بالإيميل شغال دلوقتي. الدخول بجوجل أو فيسبوك أو رقم الموبايل هيتضاف بعدين من غير ما تعمل حساب جديد.": "Sign-up by email works now. Google, Facebook and phone sign-in will be added later without creating a new account.",

    /* ---------- card ---------- */
    "كارت وحدة": "Property card",
    "رجوع للوحدة": "Back to the property",
    "- جميع الحقوق محفوظة": "All rights reserved",
    "أضف وحدتك": "List your property",
    "تقسيط على سنوات": "Instalments over years",
    "كل الأنواع": "All types",
    "عمارة": "Building",
    "مخزن": "Storehouse",
    "توين هاوس": "Twin house",
    "رخصة وعقد وتوثيق": "Licence, contract and registration",
    "من المعاينة لحد المفتاح": "From the viewing to the key",
    "تسويق عقاري": "Property marketing",
    "🔔 احفظ البحث ده": "🔔 Save this search",
    "🗺️ اعرض على الخريطة": "🗺️ Show on the map",
    "/ المفضلة": "/ Favorites",
    "مبني على أسعار إعلانات معلنة (مش أسعار صفقات مقفولة)، آخر تحديث للبيانات ٨ ديسمبر ٢٠٢٦. الرقم مش تقييم رسمي ومش بديل عن معاينة الوحدة ومراجعة المستندات. السعر النهائي بيتحدد بالتفاوض وحالة الوحدة.": "Based on advertised asking prices (not closed deal prices); data last updated 8 December 2026. This figure is not a formal valuation and does not replace viewing the unit and reviewing its documents. The final price depends on negotiation and the condition of the unit.",
  };

  window.EN_DICT = D;

  function norm(s) { return String(s).replace(/\s+/g, " ").trim(); }
  function current() { try { return localStorage.getItem("siteLang") === "en" ? "en" : "ar"; } catch (e) { return "ar"; } }
  window.siteLang = current;

  function translateTextNode(n) {
    var v = D[norm(n.nodeValue)];
    if (v == null) return;
    n.nodeValue = n.nodeValue.replace(norm(n.nodeValue), v);
  }

  function walk(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (!p) continue;
      var tag = p.nodeName;
      if (tag === "SCRIPT" || tag === "STYLE") continue;
      if (!/[\u0600-\u06FF]/.test(n.nodeValue)) continue;
      translateTextNode(n);
    }
    if (root.querySelectorAll) {
      [].forEach.call(root.querySelectorAll("[placeholder],[aria-label],[title]"), function (el) {
        ["placeholder", "aria-label", "title"].forEach(function (a) {
          var cur = el.getAttribute(a);
          if (!cur) return;
          var v = D[norm(cur)];
          if (v != null) el.setAttribute(a, v);
        });
      });
    }
  }

  function paint(root) { if (current() === "en") walk(root || document.body); }
  window.applyEnglish = paint;

  function label() {
    var b = document.getElementById("langBtn");
    if (b) b.textContent = current() === "en" ? "ع" : "EN";
  }

  function setLang(l) {
    try { localStorage.setItem("siteLang", l); } catch (e) {}
    location.reload();
  }

  if (current() === "en") {
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
    document.addEventListener("DOMContentLoaded", function () { document.body.classList.add("lang-en"); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var h = document.documentElement;
    if (current() === "en") {
      paint();
      var mo = new MutationObserver(function (muts) {
        muts.forEach(function (m) {
          [].forEach.call(m.addedNodes, function (nd) {
            if (nd.nodeType === 1) paint(nd);
            else if (nd.nodeType === 3 && nd.parentNode) translateTextNode(nd);
          });
        });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    label();
    var b = document.getElementById("langBtn");
    if (b) b.addEventListener("click", function () { setLang(current() === "en" ? "ar" : "en"); });
  });
})();
