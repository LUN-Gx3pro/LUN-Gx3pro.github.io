(function(){
  "use strict";
  var REPO = "LUN-Gx3pro/LUN-Gx3pro-Releases";
  var RELEASES_URL = "https://github.com/" + REPO + "/releases/latest";
  var $ = function(id){ return document.getElementById(id); };

  /* ---------- latest release ---------- */
  function fmtSize(b){ return b ? (b / 1048576).toFixed(1) + " MB" : ""; }
  function fmtDate(iso){
    try { return new Date(iso).toLocaleDateString("ar", { year:"numeric", month:"long", day:"numeric" }); }
    catch(e){ return ""; }
  }
  function cleanNotes(body){
    return String(body || "").split(/\r?\n/)
      .map(function(l){ return l.replace(/^[#>\-\*\s]+/, "").replace(/[`*_]/g, "").trim(); })
      .filter(function(l){ return l.length > 3; }).slice(0, 7);
  }
  function applyRelease(rel){
    var apk = (rel.assets || []).filter(function(a){ return /\.apk$/i.test(a.name); })[0];
    var ver = rel.name || rel.tag_name || "LUN-Gx3pro";
    var size = apk ? fmtSize(apk.size) : "";
    var url = apk ? apk.browser_download_url : (rel.html_url || RELEASES_URL);

    $("rel-title").classList.remove("skeleton");
    $("rel-title").textContent = ver;

    var meta = $("rel-meta"); meta.textContent = "";
    var LRI = "\u2066", PDI = "\u2069";
    function addMeta(label, value, ltr){
      if (!value) return;
      var s = document.createElement("span");
      s.appendChild(document.createTextNode(label + ": "));
      var b = document.createElement("b"); b.textContent = ltr ? LRI + value + PDI : value; s.appendChild(b);
      meta.appendChild(s);
    }
    addMeta("التاريخ", fmtDate(rel.published_at));
    addMeta("الحجم", size, true);
    addMeta("الملف", apk ? apk.name : "", true);
    addMeta("التحميلات", apk && typeof apk.download_count === "number" ? String(apk.download_count) : "");

    var tag = rel.tag_name || ver;
    var label = "تحميل " + LRI + tag + (size ? " · " + size : "") + PDI;
    ["dl-btn","dl-btn-2"].forEach(function(id){ $(id).href = url; });
    $("dl-label").textContent = label;
    if ($("nav-cta")) $("nav-cta").textContent = "تحميل " + tag;
    $("dl-label-2").textContent = apk ? "تحميل APK" : "صفحة الإصدار";
    $("hero-note").textContent = "آخر إصدار رسمي: " + LRI + tag + PDI + (rel.published_at ? " — " + fmtDate(rel.published_at) : "");

    if (apk && apk.digest) {
      var h = $("rel-hash"); h.hidden = false;
      h.textContent = String(apk.digest).replace(/^sha256:/i, "SHA-256: ");
    }
    var ul = $("rel-notes"); ul.textContent = "";
    cleanNotes(rel.body).forEach(function(t){
      var li = document.createElement("li"); li.textContent = t; ul.appendChild(li);
    });
  }
  function releaseFailed(){
    $("rel-title").classList.remove("skeleton");
    $("rel-title").textContent = "LUN-Gx3pro — أحدث إصدار رسمي";
    $("rel-meta").textContent = "اضغط زر التحميل أعلاه لفتح صفحة آخر إصدار على GitHub وتنزيل ملف APK.";
  }
  (function loadRelease(){
    var KEY = "lun-latest-release", now = Date.now();
    try {
      var c = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (c && now - c.t < 600000) { applyRelease(c.d); return; }
    } catch(e){}
    fetch("https://api.github.com/repos/" + REPO + "/releases/latest", { headers: { "Accept": "application/vnd.github+json" } })
      .then(function(r){ if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function(rel){
        applyRelease(rel);
        try { sessionStorage.setItem(KEY, JSON.stringify({ t: now, d: rel })); } catch(e){}
      })
      .catch(releaseFailed);
  })();

  /* ---------- electric logo ---------- */
  var logo = $("logo"), turb = $("turb"), body = $("logo-body"), timer = null, seed = 1;
  function electricOn(){
    if (timer || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    body.setAttribute("filter", "url(#electric)");
    timer = setInterval(function(){ seed = (seed % 90) + 1; turb.setAttribute("seed", seed); }, 85);
  }
  function electricOff(){
    clearInterval(timer); timer = null; body.removeAttribute("filter");
  }
  logo.addEventListener("pointerenter", electricOn);
  logo.addEventListener("pointerleave", electricOff);
  logo.addEventListener("pointerdown", function(){ timer ? electricOff() : electricOn(); });

  /* ---------- themes studio ---------- */
  var THEMES = {
    amoled:   { bg:"#0B0D0E", accent:"#5ED3A8" },
    midnight: { bg:"#0A101D", accent:"#4FC3F7" },
    crimson:  { bg:"#120A0D", accent:"#FF5252" },
    gold:     { bg:"#12100A", accent:"#FFD54F" }
  };
  var state = { theme:"amoled", hue:null, clock:"digital", amb:"off" };
  var screen = $("screen"), wrap = $("screen-wrap"), clockEl = $("s-clock");

  function press(group, attr, value){
    group.querySelectorAll("[" + attr + "]").forEach(function(b){
      b.setAttribute("aria-pressed", String(b.getAttribute(attr) === value));
    });
  }
  function render(){
    var t = THEMES[state.theme];
    var accent = state.hue === null ? t.accent : "hsl(" + state.hue + " 80% 61%)";
    screen.style.setProperty("--t-bg", t.bg);
    screen.style.setProperty("--t-accent", accent);
    wrap.style.setProperty("--t-accent", accent);
    clockEl.className = "s-clock " + (state.clock === "digital" ? "" : state.clock);
    wrap.classList.toggle("ambient", state.amb !== "off");
    wrap.classList.toggle("theme-ambient", state.amb === "theme");
    press($("theme-chips"), "data-theme", state.theme);
    press($("thumbs"), "data-theme", state.theme);
    press($("clock-chips"), "data-clock", state.clock);
    press($("amb-chips"), "data-amb", state.amb);
    $("hue-reset").setAttribute("aria-pressed", String(state.hue === null));
  }
  function pickTheme(e){
    var b = e.target.closest("[data-theme]"); if (!b) return;
    state.theme = b.getAttribute("data-theme"); render();
  }
  $("theme-chips").addEventListener("click", pickTheme);
  $("thumbs").addEventListener("click", pickTheme);
  $("clock-chips").addEventListener("click", function(e){
    var b = e.target.closest("[data-clock]"); if (!b) return;
    state.clock = b.getAttribute("data-clock"); render(); tick();
  });
  $("amb-chips").addEventListener("click", function(e){
    var b = e.target.closest("[data-amb]"); if (!b) return;
    state.amb = b.getAttribute("data-amb"); render();
  });
  $("hue").addEventListener("input", function(e){ state.hue = +e.target.value; render(); });
  $("hue-reset").addEventListener("click", function(){ state.hue = null; render(); });
  $("car-id-input").addEventListener("input", function(e){
    $("s-car-id").textContent = (e.target.value || "LUN-Gx3pro").trim();
  });

  /* ---------- live clock in preview ---------- */
  var ticks = $("s-ticks");
  for (var i = 0; i < 12; i++) {
    var a = i * 30 * Math.PI / 180, r1 = i % 3 === 0 ? 36 : 40, r2 = 44;
    var l = document.createElementNS("http://www.w3.org/2000/svg", "line");
    l.setAttribute("x1", 50 + r1 * Math.sin(a)); l.setAttribute("y1", 50 - r1 * Math.cos(a));
    l.setAttribute("x2", 50 + r2 * Math.sin(a)); l.setAttribute("y2", 50 - r2 * Math.cos(a));
    ticks.appendChild(l);
  }
  function tick(){
    var d = new Date(), h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
    $("s-time").textContent = (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
    $("s-date").textContent = d.toLocaleDateString("ar", { day:"numeric", month:"long", year:"numeric" });
    $("s-weekday").textContent = d.toLocaleDateString("ar", { weekday:"long" });
    $("h-hand").setAttribute("transform", "rotate(" + ((h % 12) * 30 + m * 0.5) + " 50 50)");
    $("m-hand").setAttribute("transform", "rotate(" + (m * 6 + s * 0.1) + " 50 50)");
    $("s-hand").setAttribute("transform", "rotate(" + (s * 6) + " 50 50)");
  }
  tick(); setInterval(tick, 1000);
  render();

  /* ---------- suggestion report builder ---------- */
  var sgForm = $("suggest-form"), sgStatus = $("sg-status");
  function buildReport(){
    var cat = $("sg-cat").value;
    var car = $("sg-car").value.trim() || "غير محدد";
    var phone = $("sg-phone").value.trim() || "غير محدد";
    var conn = $("sg-conn").value;
    var msg = $("sg-msg").value.trim();
    return {
      title: "[" + cat + "] " + car,
      body: "النوع: " + cat + "\nالسيارة: " + car + "\nالهاتف: " + phone + "\nالاتصال: " + conn + "\n\nالتفاصيل:\n" + msg
    };
  }
  if (sgForm) {
    sgForm.addEventListener("submit", function(e){
      e.preventDefault();
      var rep = buildReport();
      var url = "https://github.com/" + REPO + "/issues/new?title=" + encodeURIComponent(rep.title) + "&body=" + encodeURIComponent(rep.body);
      window.open(url, "_blank", "noopener");
      sgStatus.className = "sform-status ok";
      sgStatus.textContent = "تم تجهيز التذكرة وفتح صفحة GitHub Issues.";
    });
    $("sg-copy").addEventListener("click", function(){
      if (!$("sg-car").value.trim() || !$("sg-msg").value.trim()) {
        sgStatus.className = "sform-status err";
        sgStatus.textContent = "يرجى كتابة نوع السيارة والتفاصيل أولاً.";
        return;
      }
      var rep = buildReport().body;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(rep).then(function(){
          sgStatus.className = "sform-status ok";
          sgStatus.textContent = "تم نسخ التقرير! يمكنك لصقه في رسالة الصفحة.";
        }).catch(fallbackCopy);
      } else { fallbackCopy(); }
      function fallbackCopy(){
        var ta = document.createElement("textarea");
        ta.value = rep; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); sgStatus.className = "sform-status ok"; sgStatus.textContent = "تم نسخ التقرير!"; }
        catch(err){ sgStatus.className = "sform-status err"; sgStatus.textContent = "تعذّر النسخ التلقائي."; }
        document.body.removeChild(ta);
      }
    });
  }


  /* ---------- themes & wallpapers catalog ---------- */
  var FALLBACK_CATALOG = [{"id": "apple-carplay", "type": "bundle", "name": "ستايل آبل (CarPlay)", "subtitle": "ألبوم متكامل · 12 أيقونة Squircle", "description": "12 أيقونة مربعة ناعمة الحواف بأسلوب آبل iOS/CarPlay مع خلفية داكنة عريضة متناسقة لجميع أزرار الشاشة.", "accentColor": "#0A84FF", "previewColors": ["#070B14", "#0A84FF", "#34C759", "#FF3B30"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 1182, "version": "1.0", "downloadUrl": "themes/packs/apple-carplay.zip", "previewIcons": "themes/previews/apple-carplay/icons_preview.png", "previewWallpapers": ["themes/previews/apple-carplay/wallpaper.jpg"]}, {"id": "piano-tiles", "type": "bundle", "name": "مربعات البيانو", "subtitle": "ألبوم متكامل · 12 مربعاً متراصاً", "description": "12 أيقونة مربعة كبيرة متقاربة بالتناوب بين الأسود اللامع والأبيض العاجي مثل مفاتيح البيانو مع خلفية أوبسيديان هادئة.", "accentColor": "#E2E8F0", "previewColors": ["#0B0C0E", "#FFFFFF", "#111827", "#38BDF8"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 949, "version": "1.0", "downloadUrl": "themes/packs/piano-tiles.zip", "previewIcons": "themes/previews/piano-tiles/icons_preview.png", "previewWallpapers": ["themes/previews/piano-tiles/wallpaper.jpg"]}, {"id": "brushed-steel", "type": "bundle", "name": "معدن مصقول", "subtitle": "ألبوم متكامل · 12 أيقونة معدنية", "description": "12 أيقونة من الألمنيوم المصقول بنقوش سوداء حادة وأشكال متنوعة مع خلفية معدن داكن مصقول.", "accentColor": "#CBD5E1", "previewColors": ["#121315", "#CBD5E1", "#64748B", "#0F172A"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 1194, "version": "1.0", "downloadUrl": "themes/packs/brushed-steel.zip", "previewIcons": "themes/previews/brushed-steel/icons_preview.png", "previewWallpapers": ["themes/previews/brushed-steel/wallpaper.jpg"]}, {"id": "sakura-glow", "type": "bundle", "name": "ساكورا المضيء", "subtitle": "ألبوم متكامل · طابع نسائي ناعم", "description": "8 أيقونات PNG شفافة بدون إطار بتدرج وردي وبنفسجي مع خلفية أستوديو ناعمة ولون تمييز متناسق.", "accentColor": "#F472B6", "previewColors": ["#180C1A", "#F472B6", "#C084FC", "#FDE68A"], "iconCount": 8, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 23, "version": "1.0", "downloadUrl": "themes/packs/sakura-glow.zip", "previewIcons": "themes/previews/sakura-glow/icons_preview.png", "previewWallpapers": ["themes/previews/sakura-glow/wallpaper.jpg"]}, {"id": "turbo-neon", "type": "bundle", "name": "توربو نيون", "subtitle": "ألبوم متكامل · رياضي شبابي", "description": "8 أيقونات PNG شفافة بخطوط سماوية وبرتقالية حادة مع خلفية كربونية مضيئة لشاشة السيارة.", "accentColor": "#00E5FF", "previewColors": ["#08101C", "#00E5FF", "#FF3D00", "#76FF03"], "iconCount": 8, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 24, "version": "1.0", "downloadUrl": "themes/packs/turbo-neon.zip", "previewIcons": "themes/previews/turbo-neon/icons_preview.png", "previewWallpapers": ["themes/previews/turbo-neon/wallpaper.jpg"]}, {"id": "royal-gold-icons", "type": "icons", "name": "الذهبي الملكي", "subtitle": "ثيم أيقونات فقط · بدون خلفية", "description": "مجموعة 8 أيقونات ذهبية شفافة بدون إطار تعمل فوق أي خلفية تختارها على شاشة السيارة.", "accentColor": "#FFD54F", "previewColors": ["#12100A", "#FFD54F", "#F59E0B", "#FFF8E1"], "iconCount": 8, "hasWallpaper": false, "wallpaperCount": 0, "sizeKb": 14, "version": "1.0", "downloadUrl": "themes/packs/royal-gold-icons.zip", "previewIcons": "themes/previews/royal-gold-icons/icons_preview.png"}, {"id": "night-highway-wallpapers", "type": "wallpaper", "name": "خلفيات الطريق الليلي", "subtitle": "حزمة خلفيات إضافية · 1920×720", "description": "خلفيتان عريضتان بدقة شاشات السيارات (2.67:1) بألوان هادئة غير مشتتة للقيادة الليلية.", "accentColor": "#5ED3A8", "previewColors": ["#0A0E18", "#4FC3F7", "#091410", "#5ED3A8"], "iconCount": 0, "hasWallpaper": true, "wallpaperCount": 2, "sizeKb": 20, "version": "1.0", "downloadUrl": "themes/packs/night-highway-wallpapers.zip", "previewWallpapers": ["themes/previews/night-highway-wallpapers/wallpaper_1.jpg", "themes/previews/night-highway-wallpapers/wallpaper_2.jpg"]}, {"id": "stealth-black", "type": "bundle", "name": "أيقونات بلاك", "subtitle": "ألبوم متكامل · داكن مطفي فخم", "description": "8 أيقونات سوداء مطفية بحواف فضية دقيقة مع خلفية أوبسيديان داكنة غير عاكسة للقيادة الليلية.", "accentColor": "#94A3B8", "previewColors": ["#040507", "#16191E", "#94A3B8", "#F8FAFC"], "iconCount": 8, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 23, "version": "1.0", "downloadUrl": "themes/packs/stealth-black.zip", "previewIcons": "themes/previews/stealth-black/icons_preview.png", "previewWallpapers": ["themes/previews/stealth-black/wallpaper.jpg"]}, {"id": "crystal-glass", "type": "bundle", "name": "تيم زجاجي", "subtitle": "ألبوم متكامل · شفافية زجاجية", "description": "8 أيقونات بتأثير الزجاج المصنفر واللمعان الجليدي مع خلفية زجاجية سماوية هادئة.", "accentColor": "#7DD3FC", "previewColors": ["#080F1A", "#0F2030", "#7DD3FC", "#FFFFFF"], "iconCount": 8, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 25, "version": "1.0", "downloadUrl": "themes/packs/crystal-glass.zip", "previewIcons": "themes/previews/crystal-glass/icons_preview.png", "previewWallpapers": ["themes/previews/crystal-glass/wallpaper.jpg"]}, {"id": "carbon-fiber", "type": "bundle", "name": "تيم كربون فايبر", "subtitle": "ألبوم متكامل · رياضي بنسيج الكربون", "description": "8 أيقونات فولاذية بلمسات حمراء رياضية مع خلفية كربون فايبر منسوجة لشاشة السيارة.", "accentColor": "#EF4444", "previewColors": ["#08090C", "#1E2228", "#EF4444", "#F59E0B"], "iconCount": 8, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 121, "version": "1.0", "downloadUrl": "themes/packs/carbon-fiber.zip", "previewIcons": "themes/previews/carbon-fiber/icons_preview.png", "previewWallpapers": ["themes/previews/carbon-fiber/wallpaper.jpg"]}, {"id": "silk-rose", "type": "bundle", "name": "وردي حريري ناعم", "subtitle": "ألبوم متكامل · طابع ناعم وأنيق", "description": "8 أيقونات وردية حريرية ناعمة بلمعة لؤلؤية مع خلفية متدرجة دافئة.", "accentColor": "#F9A8D4", "previewColors": ["#0E0810", "#24101E", "#F9A8D4", "#FEF3C7"], "iconCount": 8, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 24, "version": "1.0", "downloadUrl": "themes/packs/silk-rose.zip", "previewIcons": "themes/previews/silk-rose/icons_preview.png", "previewWallpapers": ["themes/previews/silk-rose/wallpaper.jpg"]}];
  var TYPE_LABELS = { bundle: "ألبوم متكامل", icons: "ثيم أيقونات", wallpaper: "خلفيات" };
  var packsGrid = $("packs-grid");
  var packFilters = $("pack-filters");
  var allPacks = FALLBACK_CATALOG;
  var activeFilter = "all";
  var searchQuery = "";

  function safeRelUrl(u){
    var s = String(u || "").trim();
    if (!s || s.indexOf("..") !== -1 || s.indexOf("//") !== -1 || s.indexOf("\\") !== -1 || s.indexOf(":") !== -1) {
      return "#";
    }
    return /^themes\/[a-zA-Z0-9_\-\/\.]+$/.test(s) ? s : "#";
  }
  function safeHex(c){
    var s = String(c || "").trim();
    return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : "#5ED3A8";
  }
  function renderPacks(){
    if (!packsGrid) return;
    var items = allPacks.filter(function(p){
      if (activeFilter !== "all" && p.type !== activeFilter) return false;
      if (searchQuery) {
        var hay = (String(p.name || "") + " " + String(p.subtitle || "") + " " + String(p.description || "")).toLowerCase();
        if (hay.indexOf(searchQuery) === -1) return false;
      }
      return true;
    });
    if (!items.length) {
      packsGrid.textContent = "";
      var emp = document.createElement("div");
      emp.className = "pack-empty";
      emp.textContent = "لا توجد حزم مطابقة للبحث الحالي.";
      packsGrid.appendChild(emp);
      return;
    }
    packsGrid.textContent = "";
    items.forEach(function(p){
      var card = document.createElement("article");
      card.className = "pack-card";

      // Top: Name + Badge + Subtitle
      var topWrap = document.createElement("div");
      var top = document.createElement("div");
      top.className = "pack-top";
      var h3 = document.createElement("h3");
      h3.style.margin = "0";
      h3.textContent = String(p.name || "");
      var badge = document.createElement("span");
      badge.className = "pack-badge";
      badge.textContent = TYPE_LABELS[p.type] || String(p.type || "");
      top.appendChild(h3);
      top.appendChild(badge);
      topWrap.appendChild(top);

      var sub = document.createElement("p");
      sub.className = "pack-sub";
      sub.style.margin = "6px 0 0";
      sub.textContent = String(p.subtitle || "");
      topWrap.appendChild(sub);

      // Middle: Direct Visual Preview (Wallpaper + Icons overlay)
      var vis = document.createElement("div");
      vis.className = "pack-visual";
      vis.setAttribute("role", "button");
      vis.setAttribute("tabindex", "0");
      vis.setAttribute("aria-label", "معاينة " + String(p.name || ""));
      vis.addEventListener("click", function(){ openPackPreview(String(p.id || "")); });
      vis.addEventListener("keydown", function(ev){
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openPackPreview(String(p.id || ""));
        }
      });

      var wps = Array.isArray(p.previewWallpapers) ? p.previewWallpapers : [];
      if (wps.length > 0 && safeRelUrl(wps[0]) !== "#") {
        var wpImg = document.createElement("img");
        wpImg.className = "pack-vis-wp";
        wpImg.loading = "lazy";
        wpImg.alt = String(p.name || "") + " wallpaper";
        wpImg.src = safeRelUrl(wps[0]);
        vis.appendChild(wpImg);
      }
      if (p.previewIcons && safeRelUrl(p.previewIcons) !== "#") {
        var icImg = document.createElement("img");
        icImg.className = "pack-vis-ic";
        icImg.loading = "lazy";
        icImg.alt = String(p.name || "") + " icons";
        icImg.src = safeRelUrl(p.previewIcons);
        vis.appendChild(icImg);
      }

      // Bottom: Meta + Actions
      var botWrap = document.createElement("div");
      var metaEl = document.createElement("div");
      metaEl.className = "pack-meta";
      if (p.iconCount > 0) {
        var s1 = document.createElement("span");
        s1.textContent = Number(p.iconCount) + " أيقونة PNG";
        metaEl.appendChild(s1);
      }
      if (p.wallpaperCount > 0) {
        var s2 = document.createElement("span");
        s2.textContent = Number(p.wallpaperCount) + " خلفية";
        metaEl.appendChild(s2);
      }
      var s3 = document.createElement("span");
      s3.textContent = (Number(p.sizeKb) || 1) + " KB";
      metaEl.appendChild(s3);

      var actions = document.createElement("div");
      actions.className = "pack-actions";
      var prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "btn-ghost";
      prevBtn.setAttribute("data-preview", String(p.id || ""));
      prevBtn.textContent = "تكبير المعاينة";
      var dlA = document.createElement("a");
      dlA.className = "btn";
      dlA.style.justifyContent = "center";
      dlA.href = safeRelUrl(p.downloadUrl);
      dlA.setAttribute("download", "");
      dlA.textContent = "تحميل";
      actions.appendChild(prevBtn);
      actions.appendChild(dlA);

      botWrap.appendChild(metaEl);
      botWrap.appendChild(actions);
      card.appendChild(topWrap);
      card.appendChild(vis);
      card.appendChild(botWrap);
      packsGrid.appendChild(card);
    });
  }


  var packModal = $("pack-modal"), pmClose = $("pm-close");
  function openPackPreview(packId){
    var p = allPacks.find(function(x){ return x.id === packId; });
    if (!p || !packModal) return;
    $("pm-title").textContent = p.name;
    $("pm-sub").textContent = p.subtitle || "";
    $("pm-desc").textContent = p.description || "";
    $("pm-dl").href = safeRelUrl(p.downloadUrl);
    var stage = $("pm-stage");
    stage.textContent = "";
    var wps = p.previewWallpapers || [];
    if (p.previewIcons) {
      if (wps.length > 0) {
        var wpImg = document.createElement("img");
        wpImg.className = "stage-wp";
        wpImg.src = safeRelUrl(wps[0]);
        wpImg.alt = "خلفية " + p.name;
        stage.appendChild(wpImg);
      }
      var icImg = document.createElement("img");
      icImg.className = "stage-icons";
      icImg.src = safeRelUrl(p.previewIcons);
      icImg.alt = "أيقونات " + p.name;
      stage.appendChild(icImg);
    } else if (wps.length > 0) {
      var grid = document.createElement("div");
      grid.className = "pack-wp-grid";
      wps.forEach(function(u){
        var im = document.createElement("img");
        im.src = safeRelUrl(u);
        im.alt = p.name;
        grid.appendChild(im);
      });
      stage.appendChild(grid);
    }
    lastFocus = document.activeElement;
    packModal.classList.add("open");
    if (pmClose) pmClose.focus();
  }
  if (packsGrid) {
    packsGrid.addEventListener("click", function(e){
      var btn = e.target.closest("[data-preview]");
      if (btn) openPackPreview(btn.dataset.preview);
    });
  }
  var lastFocus = null;
  function closeModal(){
    if (!packModal) return;
    packModal.classList.remove("open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }
  if (pmClose) pmClose.addEventListener("click", closeModal);
  if (packModal) packModal.addEventListener("click", function(e){ if (e.target === packModal) closeModal(); });
  document.addEventListener("keydown", function(e){
    if (e.key === "Escape" && packModal && packModal.classList.contains("open")) closeModal();
  });

  /* ---------- mobile nav toggle ---------- */
  var navToggle = $("nav-toggle"), mainNav = $("main-nav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function(){
      var isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    mainNav.addEventListener("click", function(e){
      if (e.target.tagName === "A") {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  if (packFilters) {
    packFilters.addEventListener("click", function(e){
      var btn = e.target.closest("[data-filter]");
      if (!btn) return;
      activeFilter = btn.dataset.filter;
      packFilters.querySelectorAll("[data-filter]").forEach(function(b){
        b.setAttribute("aria-pressed", String(b === btn));
      });
      renderPacks();
    });
  }

  fetch("themes/catalog.json").then(function(r){ return r.ok ? r.json() : null; }).then(function(data){
    if (data && Array.isArray(data.items) && data.items.length) {
      allPacks = data.items;
    }
    renderPacks();
  }).catch(function(){ renderPacks(); });


  var packSearch = $("pack-search");
  if (packSearch) {
    packSearch.addEventListener("input", function(e){
      searchQuery = String(e.target.value || "").trim().toLowerCase();
      renderPacks();
    });
  }
/* ---------- scroll header state ---------- */
  var headerEl = document.querySelector("header.nav");
  if (headerEl) {
    window.addEventListener("scroll", function(){
      headerEl.classList.toggle("scrolled", window.scrollY > 18);
    }, { passive: true });
  }

  /* ---------- reveal on scroll ---------- */
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: .12 });
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add("in"); }); }
})();
