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
    var apkAssets = (rel.assets || []).filter(function(a){
      return /\.apk$/i.test(a.name) && !/(debug|beta|alpha|rc|test)/i.test(a.name);
    });
    var apk = apkAssets.filter(function(a){ return /release\.apk$/i.test(a.name); })[0] || apkAssets[0];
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
      window.open(url, "_blank", "noopener,noreferrer");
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
  var FALLBACK_CATALOG = [{"id": "ath-yanni-v2", "type": "bundle", "name": "آث يني (فضة ومرجان قبائلي)", "subtitle": "ألبوم تراثي متكامل · 13 أيقونة + خلفية جرجرة", "description": "13 أيقونة فاخرة مستوحاة من حلي آث يني الفضية المنقوشة والمرجان الأحمر والمينا الملونة، مع خلفية جبال جرجرة عند الغسق.", "accentColor": "#C63D2F", "previewColors": ["#1C2026", "#BFC4CA", "#C63D2F", "#1E7F4F"], "iconCount": 13, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 5012, "version": "1.0", "downloadUrl": "themes/packs/ath-yanni-v2.zip", "previewIcons": "themes/previews/ath-yanni-v2/icons_preview.png", "previewWallpapers": ["themes/previews/ath-yanni-v2/wallpaper.jpg"], "sha256": "95e5c705fc6b573440866f8218d6f58be8e42ff6989139f8335d9c8c821b4c5a"}, {"id": "chaoui-aures", "type": "bundle", "name": "الشاوية (الأوراس: باتنة، خنشلة، أم البواقي)", "subtitle": "ألبوم تراثي متكامل · 13 أيقونة + خلفية الأوراس", "description": "13 أيقونة بفضة الأوراس المعتّقة وزوايا المعيّن المتدرج المستوحاة من الخلال الشاوي وفصوص العقيق والعنبر، مع خلفية غسق جبال الأوراس.", "accentColor": "#B8472A", "previewColors": ["#1D2024", "#A9A8A5", "#B8472A", "#2C8A86"], "iconCount": 13, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 4679, "version": "1.0", "downloadUrl": "themes/packs/chaoui-aures.zip", "previewIcons": "themes/previews/chaoui-aures/icons_preview.png", "previewWallpapers": ["themes/previews/chaoui-aures/wallpaper.jpg"], "sha256": "42804c3104f14ddf31550a3110e2ae1ff3aa3b980d814b1a486b539b2cbc55eb"}, {"id": "android-auto-style", "type": "icons", "name": "ستايل أندرويد أوتو (Android Auto)", "subtitle": "حزمة أيقونات دائرية · 13 أيقونة", "description": "13 أيقونة دائرية موحّدة بأسلوب Material Design / Android Auto بألوان واضحة ومريحة للقيادة.", "accentColor": "#1A73E8", "previewColors": ["#1A73E8", "#E50914", "#00897B", "#FB8C00"], "iconCount": 13, "hasWallpaper": false, "wallpaperCount": 0, "sizeKb": 1856, "version": "1.0", "downloadUrl": "themes/packs/android-auto-style.zip", "previewIcons": "themes/previews/android-auto-style/icons_preview.png", "previewWallpapers": [], "sha256": "5b4a6d44f6cae1d77cfb0ffe1641f53ed37c5af54b53d3bc6f1d832291753dbe"}, {"id": "apple-carplay", "type": "bundle", "name": "ستايل آبل (CarPlay)", "subtitle": "ألبوم متكامل · 12 أيقونة Squircle", "description": "12 أيقونة مربعة ناعمة الحواف بأسلوب آبل iOS/CarPlay مع خلفية داكنة عريضة متناسقة لجميع أزرار الشاشة.", "accentColor": "#0A84FF", "previewColors": ["#070B14", "#0A84FF", "#34C759", "#FF3B30"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 1183, "version": "1.0", "downloadUrl": "themes/packs/apple-carplay.zip", "previewIcons": "themes/previews/apple-carplay/icons_preview.png", "previewWallpapers": ["themes/previews/apple-carplay/wallpaper.jpg"], "sha256": "898e72b3812a366ec840e9d46924f08280d3492d161054c016163aa25260252c"}, {"id": "piano-tiles", "type": "bundle", "name": "مربعات البيانو", "subtitle": "ألبوم متكامل · 12 مربعاً متراصاً", "description": "12 أيقونة مربعة كبيرة متقاربة بالتناوب بين الأسود اللامع والأبيض العاجي مثل مفاتيح البيانو مع خلفية أوبسيديان هادئة.", "accentColor": "#E2E8F0", "previewColors": ["#0B0C0E", "#FFFFFF", "#111827", "#38BDF8"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 950, "version": "1.0", "downloadUrl": "themes/packs/piano-tiles.zip", "previewIcons": "themes/previews/piano-tiles/icons_preview.png", "previewWallpapers": ["themes/previews/piano-tiles/wallpaper.jpg"], "sha256": "bd997f6e7e41c9bf9835e792976fc5e803835d0adab9e9295e04e13854805e5f"}, {"id": "brushed-steel", "type": "bundle", "name": "معدن مصقول", "subtitle": "ألبوم متكامل · 12 أيقونة معدنية", "description": "12 أيقونة من الألمنيوم المصقول بنقوش سوداء حادة وأشكال متنوعة مع خلفية معدن داكن مصقول.", "accentColor": "#CBD5E1", "previewColors": ["#121315", "#CBD5E1", "#64748B", "#0F172A"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 1195, "version": "1.0", "downloadUrl": "themes/packs/brushed-steel.zip", "previewIcons": "themes/previews/brushed-steel/icons_preview.png", "previewWallpapers": ["themes/previews/brushed-steel/wallpaper.jpg"], "sha256": "173816faaa6f753e8322181a3df8b550f085f9a3263ce91d67eeba9f80af6c60"}, {"id": "sakura-glow", "type": "bundle", "name": "ساكورا المضيء", "subtitle": "ألبوم متكامل · طابع نسائي ناعم", "description": "8 أيقونات PNG شفافة بدون إطار بتدرج وردي وبنفسجي مع خلفية أستوديو ناعمة ولون تمييز متناسق.", "accentColor": "#F472B6", "previewColors": ["#180C1A", "#F472B6", "#C084FC", "#FDE68A"], "iconCount": 8, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 308, "version": "1.0", "downloadUrl": "themes/packs/sakura-glow.zip", "previewIcons": "themes/previews/sakura-glow/icons_preview.png", "previewWallpapers": ["themes/previews/sakura-glow/wallpaper.jpg"], "sha256": "d4fef7c20f589c5cf3e1e82aeb1a082e6917565e8edfde1c0ea57d460509e580"}, {"id": "turbo-neon", "type": "bundle", "name": "توربو نيون", "subtitle": "ألبوم متكامل · رياضي شبابي", "description": "8 أيقونات PNG شفافة بخطوط سماوية وبرتقالية حادة مع خلفية كربونية مضيئة لشاشة السيارة.", "accentColor": "#00E5FF", "previewColors": ["#08101C", "#00E5FF", "#FF3D00", "#76FF03"], "iconCount": 8, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 326, "version": "1.0", "downloadUrl": "themes/packs/turbo-neon.zip", "previewIcons": "themes/previews/turbo-neon/icons_preview.png", "previewWallpapers": ["themes/previews/turbo-neon/wallpaper.jpg"], "sha256": "7b66432842d9b516bffbf0aa8b72df7a1ea8ba76d0e70b8308ba9f8aa0b8f1f6"}, {"id": "royal-gold-icons", "type": "icons", "name": "الذهبي الملكي", "subtitle": "ثيم أيقونات فقط · بدون خلفية", "description": "مجموعة 8 أيقونات ذهبية شفافة بدون إطار تعمل فوق أي خلفية تختارها على شاشة السيارة.", "accentColor": "#FFD54F", "previewColors": ["#12100A", "#FFD54F", "#F59E0B", "#FFF8E1"], "iconCount": 8, "hasWallpaper": false, "wallpaperCount": 0, "sizeKb": 14, "version": "1.0", "downloadUrl": "themes/packs/royal-gold-icons.zip", "previewIcons": "themes/previews/royal-gold-icons/icons_preview.png", "sha256": "36469bfd378d78b1590ba3f00e5fa879f110e0119f5569ba5f617248b7d59ccc"}, {"id": "night-highway-wallpapers", "type": "wallpaper", "name": "خلفيات الطريق الليلي", "subtitle": "حزمة خلفيات إضافية · 1920×720", "description": "خلفيتان عريضتان بدقة شاشات السيارات (2.67:1) بألوان هادئة غير مشتتة للقيادة الليلية.", "accentColor": "#5ED3A8", "previewColors": ["#0A0E18", "#4FC3F7", "#091410", "#5ED3A8"], "iconCount": 0, "hasWallpaper": true, "wallpaperCount": 2, "sizeKb": 586, "version": "1.0", "downloadUrl": "themes/packs/night-highway-wallpapers.zip", "previewWallpapers": ["themes/previews/night-highway-wallpapers/wallpaper_1.jpg", "themes/previews/night-highway-wallpapers/wallpaper_2.jpg"], "sha256": "cf4dd992b4d77e9479d0f20e57e0a19a25e3c04277b5c19fdad2e06ebc5b639b"}, {"id": "stealth-black", "type": "bundle", "name": "أيقونات بلاك", "subtitle": "ألبوم متكامل · داكن مطفي فخم", "description": "8 أيقونات سوداء مطفية بحواف فضية دقيقة مع خلفية أوبسيديان داكنة غير عاكسة للقيادة الليلية.", "accentColor": "#94A3B8", "previewColors": ["#040507", "#16191E", "#94A3B8", "#F8FAFC"], "iconCount": 8, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 211, "version": "1.0", "downloadUrl": "themes/packs/stealth-black.zip", "previewIcons": "themes/previews/stealth-black/icons_preview.png", "previewWallpapers": ["themes/previews/stealth-black/wallpaper.jpg"], "sha256": "7a9648ea05955fd674c1cdab67407d24d2cdad035fdbc525c302083e28b0823c"}, {"id": "crystal-glass", "type": "bundle", "name": "تيم زجاجي", "subtitle": "ألبوم متكامل · شفافية زجاجية", "description": "8 أيقونات بتأثير الزجاج المصنفر واللمعان الجليدي مع خلفية زجاجية سماوية هادئة.", "accentColor": "#7DD3FC", "previewColors": ["#080F1A", "#0F2030", "#7DD3FC", "#FFFFFF"], "iconCount": 8, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 210, "version": "1.0", "downloadUrl": "themes/packs/crystal-glass.zip", "previewIcons": "themes/previews/crystal-glass/icons_preview.png", "previewWallpapers": ["themes/previews/crystal-glass/wallpaper.jpg"], "sha256": "6226aa746e5106f10e39c00b7a1a7d44ab959af75395aea3b2399b05b1beff0f"}, {"id": "carbon-fiber", "type": "bundle", "name": "تيم كربون فايبر", "subtitle": "ألبوم متكامل · رياضي بنسيج الكربون", "description": "8 أيقونات فولاذية بلمسات حمراء رياضية مع خلفية كربون فايبر منسوجة لشاشة السيارة.", "accentColor": "#EF4444", "previewColors": ["#08090C", "#1E2228", "#EF4444", "#F59E0B"], "iconCount": 8, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 499, "version": "1.0", "downloadUrl": "themes/packs/carbon-fiber.zip", "previewIcons": "themes/previews/carbon-fiber/icons_preview.png", "previewWallpapers": ["themes/previews/carbon-fiber/wallpaper.jpg"], "sha256": "670d3b438cdba4b7ef2bf76f64db96faf525a2745bc311869210251f285d6607"}, {"id": "silk-rose", "type": "bundle", "name": "وردي حريري ناعم", "subtitle": "ألبوم متكامل · طابع ناعم وأنيق", "description": "8 أيقونات وردية حريرية ناعمة بلمعة لؤلؤية مع خلفية متدرجة دافئة.", "accentColor": "#F9A8D4", "previewColors": ["#0E0810", "#24101E", "#F9A8D4", "#FEF3C7"], "iconCount": 8, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 316, "version": "1.0", "downloadUrl": "themes/packs/silk-rose.zip", "previewIcons": "themes/previews/silk-rose/icons_preview.png", "previewWallpapers": ["themes/previews/silk-rose/wallpaper.jpg"], "sha256": "dada5f50554f2ea99abfaabf80296b553e74e37ebf92ab159940e9b91c98c1ce"}, {"id": "algerian-zellige", "type": "bundle", "name": "الزليج الجزائري (Algerian Zellige)", "subtitle": "12 أيقونة · 1 خلفية", "description": "12 أيقونة مستوحاة من فن الزليج الجزائري مع خلفية متناسقة لشاشة LUN-Gx3pro.", "accentColor": "#168AAD", "previewColors": ["#0B0F17", "#168AAD", "#E2E8F0", "#1E293B"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 1629, "version": "1.0.0", "downloadUrl": "themes/packs/algerian-zellige-theme.zip", "sha256": "dc881d7928de38f9d92f40037347573e4af0a9335974a6e1ee1e326ae80baf17", "previewWallpapers": ["themes/previews/algerian-zellige/wallpaper.jpg"], "previewIcons": "themes/previews/algerian-zellige/icons_preview.png"}, {"id": "diag-master-auto", "type": "bundle", "name": "دياج ماستر أوتو (Diag Master Auto)", "subtitle": "12 أيقونة · خلفيتان", "description": "12 أيقونة بطابع تقني أحمر مع خلفيتين متوافقتين مع شاشة LUN-Gx3pro.", "accentColor": "#DC2626", "previewColors": ["#0B0F17", "#DC2626", "#E2E8F0", "#1E293B"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 2, "sizeKb": 1284, "version": "1.0.0", "downloadUrl": "themes/packs/diag-master-auto-theme.zip", "sha256": "da75f96c85987c9a5265a427d4ad2e12547570166333d536d7438787b97075d9", "previewWallpapers": ["themes/previews/diag-master-auto/wallpaper_1.jpg", "themes/previews/diag-master-auto/wallpaper_2.jpg"], "previewIcons": "themes/previews/diag-master-auto/icons_preview.png"}, {"id": "geely-carbon-integrated", "type": "bundle", "name": "جيلي كربون مدمج (Carbon Integrated)", "subtitle": "12 أيقونة · 1 خلفية", "description": "12 أيقونة بنسيج الكربون الداكن ولمسات حمراء لشاشة LUN-Gx3pro.", "accentColor": "#D71920", "previewColors": ["#0B0F17", "#D71920", "#E2E8F0", "#1E293B"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 469, "version": "1.0.0", "downloadUrl": "themes/packs/geely-carbon-integrated-theme.zip", "sha256": "3cc7a56ce3ef493208c1780010d0abce32439a3f65380232b60689116968d48e", "previewWallpapers": ["themes/previews/geely-carbon-integrated/wallpaper.jpg"], "previewIcons": "themes/previews/geely-carbon-integrated/icons_preview.png"}, {"id": "geely-gx3-pro", "type": "bundle", "name": "Geely GX3 Pro", "subtitle": "12 أيقونة · 1 خلفية", "description": "12 أيقونة وخلفية داكنة مصممة خصيصاً لواجهة LUN-Gx3pro.", "accentColor": "#38BDF8", "previewColors": ["#0B0F17", "#38BDF8", "#E2E8F0", "#1E293B"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 370, "version": "1.0.0", "downloadUrl": "themes/packs/geely-gx3-pro.zip", "sha256": "3909a3e2dd99e910f227463d9c996f1ad2039bc26a6b973a284522982bc0c914", "previewWallpapers": ["themes/previews/geely-gx3-pro/wallpaper.jpg"], "previewIcons": "themes/previews/geely-gx3-pro/icons_preview.png"}, {"id": "geely-gx3", "type": "bundle", "name": "Geely GX3", "subtitle": "12 أيقونة · 1 خلفية", "description": "12 أيقونة وخلفية بلمسات حمراء متناسقة مع شاشة LUN-Gx3pro.", "accentColor": "#DC2626", "previewColors": ["#0B0F17", "#DC2626", "#E2E8F0", "#1E293B"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 1062, "version": "1.0.0", "downloadUrl": "themes/packs/geely-gx3-theme.zip", "sha256": "60b1278a5efeaacaeeb3a8ab6a3acbf34070b00f04009de1193b66fcb5158a79", "previewWallpapers": ["themes/previews/geely-gx3/wallpaper.jpg"], "previewIcons": "themes/previews/geely-gx3/icons_preview.png"}, {"id": "geely-sport-racing", "type": "bundle", "name": "جيلي سبورت ريسينغ (Sport Racing)", "subtitle": "12 أيقونة · 1 خلفية", "description": "12 أيقونة بطابع رياضي أحمر مع خلفية ديناميكية لشاشة LUN-Gx3pro.", "accentColor": "#E32636", "previewColors": ["#0B0F17", "#E32636", "#E2E8F0", "#1E293B"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 1326, "version": "1.0.0", "downloadUrl": "themes/packs/geely-sport-racing-theme.zip", "sha256": "49c386ffc351050c2a11cd545800c816941298ba7b1c2112bb9fed3c6f3f6bdb", "previewWallpapers": ["themes/previews/geely-sport-racing/wallpaper.jpg"], "previewIcons": "themes/previews/geely-sport-racing/icons_preview.png"}, {"id": "royal-jewelry", "type": "bundle", "name": "مجوهرات ملكية (Royal Jewelry)", "subtitle": "12 أيقونة · 1 خلفية", "description": "12 أيقونة بلمسات ذهبية فاخرة وخلفية داكنة لشاشة LUN-Gx3pro.", "accentColor": "#D4AF37", "previewColors": ["#0B0F17", "#D4AF37", "#E2E8F0", "#1E293B"], "iconCount": 12, "hasWallpaper": true, "wallpaperCount": 1, "sizeKb": 1419, "version": "1.0.0", "downloadUrl": "themes/packs/royal-jewelry-theme.zip", "sha256": "65bb0fadd136c8befa2819a44ec99cacceb125611cd0c075d22b17cd953a315d", "previewWallpapers": ["themes/previews/royal-jewelry/wallpaper.jpg"], "previewIcons": "themes/previews/royal-jewelry/icons_preview.png"}];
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
        wpImg.alt = "خلفية " + String(p.name || "");
        wpImg.src = safeRelUrl(wps[0]);
        vis.appendChild(wpImg);
      }
      if (p.previewIcons && safeRelUrl(p.previewIcons) !== "#") {
        var icImg = document.createElement("img");
        icImg.className = "pack-vis-ic";
        icImg.loading = "lazy";
        icImg.alt = "أيقونات " + String(p.name || "");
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
    document.body.style.overflow = "hidden";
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
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }
  if (pmClose) pmClose.addEventListener("click", closeModal);
  if (packModal) packModal.addEventListener("click", function(e){ if (e.target === packModal) closeModal(); });
  document.addEventListener("keydown", function(e){
    if (!packModal || !packModal.classList.contains("open")) return;
    if (e.key === "Escape") { closeModal(); return; }
    if (e.key === "Tab") {
      var focusables = Array.prototype.slice.call(
        packModal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter(function(el){ return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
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

  /* ---------- qr share modal ---------- */
  var SITE_URL = "https://lun-gx3pro.github.io/";
  var shareModal = $("share-modal"), smClose = $("sm-close"), smCopy = $("sm-copy"), smNative = $("sm-native"), smStatus = $("sm-status");
  var lastShareFocus = null, statusTimer = null;

  function setShareStatus(msg, isErr){
    if (!smStatus) return;
    clearTimeout(statusTimer);
    smStatus.className = "share-status" + (isErr ? " err" : "");
    smStatus.textContent = msg;
    if (msg) {
      statusTimer = setTimeout(function(){ smStatus.textContent = ""; }, 2600);
    }
  }
  function openShareModal(trigger){
    if (!shareModal) return;
    lastShareFocus = trigger || document.activeElement;
    if (smStatus) smStatus.textContent = "";
    shareModal.classList.add("open");
    document.body.style.overflow = "hidden";
    if (smClose) smClose.focus();
  }
  function closeShareModal(){
    if (!shareModal) return;
    shareModal.classList.remove("open");
    document.body.style.overflow = "";
    clearTimeout(statusTimer);
    if (smStatus) smStatus.textContent = "";
    if (lastShareFocus && typeof lastShareFocus.focus === "function") lastShareFocus.focus();
  }
  if (shareModal) {
    document.querySelectorAll("[data-open-share]").forEach(function(btn){
      btn.addEventListener("click", function(){ openShareModal(btn); });
    });
    if (smClose) smClose.addEventListener("click", closeShareModal);
    shareModal.addEventListener("click", function(e){ if (e.target === shareModal) closeShareModal(); });
    document.addEventListener("keydown", function(e){
      if (!shareModal.classList.contains("open")) return;
      if (e.key === "Escape") { closeShareModal(); return; }
      if (e.key === "Tab") {
        var focusables = Array.prototype.slice.call(
          shareModal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter(function(el){ return el.offsetParent !== null; });
        if (!focusables.length) return;
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        }
      }
    });
    if (smCopy) {
      smCopy.addEventListener("click", function(){
        function fallbackCopy(){
          var ta = document.createElement("textarea");
          ta.value = SITE_URL; ta.setAttribute("readonly", "");
          ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select();
          try {
            document.execCommand("copy");
            setShareStatus("تم النسخ");
          } catch(err) {
            setShareStatus("تعذّر النسخ التلقائي", true);
          }
          document.body.removeChild(ta);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(SITE_URL).then(function(){
            setShareStatus("تم النسخ");
          }).catch(fallbackCopy);
        } else {
          fallbackCopy();
        }
      });
    }
    if (smNative && typeof navigator.share === "function") {
      smNative.hidden = false;
      smNative.addEventListener("click", function(){
        navigator.share({
          title: document.title || "LUN-Gx3pro",
          text: "LUN-Gx3pro — واجهة القيادة لشاشة سيارتك",
          url: SITE_URL
        }).catch(function(err){
          if (err && err.name !== "AbortError") setShareStatus("تعذّرت المشاركة", true);
        });
      });
    }
  }

})();
