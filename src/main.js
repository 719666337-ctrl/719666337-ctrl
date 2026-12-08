/* RUNJING HARDWARE · 交互脚本：多语言（含阿拉伯语 RTL）、产品渲染与筛选、询价链接、返回顶部
   修改文字/联系方式/产品请编辑 src/data.js，无需改动本文件。 */

(function () {
  "use strict";

  let lang = localStorage.getItem("ys-lang") || "en";
  if (!I18N[lang]) lang = "en";
  let activeCat = "all";

  const $ = (sel) => document.querySelector(sel);
  const t = (key) => I18N[lang][key] || I18N.en[key] || key;
  const catKey = { all: "catAll", legs: "catLegs", feet: "catFeet", plates: "catPlates", tubes: "catTubes" };

  function waLink(productName) {
    const msg = t("msgPrefix") + (productName || "");
    return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg.trim());
  }

  /* ---------- 语言切换器 ---------- */
  function renderLangSwitch() {
    const box = $("#langSwitch");
    box.innerHTML = "";
    LANGS.forEach((l, i) => {
      if (i > 0) {
        const sep = document.createElement("span");
        sep.className = "sep";
        sep.textContent = "/";
        box.appendChild(sep);
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = l.label;
      btn.setAttribute("aria-label", l.code);
      btn.classList.toggle("is-active", l.code === lang);
      btn.addEventListener("click", () => {
        if (lang === l.code) return;
        lang = l.code;
        localStorage.setItem("ys-lang", lang);
        applyLang();
      });
      box.appendChild(btn);
    });
  }

  /* ---------- 分类标签 ---------- */
  function renderTabs() {
    const box = $("#catTabs");
    box.innerHTML = "";
    Object.keys(catKey).forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = t(catKey[cat]);
      btn.classList.toggle("is-active", cat === activeCat);
      btn.addEventListener("click", () => {
        activeCat = cat;
        renderTabs();
        renderProducts();
      });
      box.appendChild(btn);
    });
  }

  /* ---------- 产品网格 ---------- */
  function renderProducts() {
    const grid = $("#productGrid");
    grid.innerHTML = "";
    PRODUCTS.filter((p) => activeCat === "all" || p.cat === activeCat).forEach((p) => {
      const name = p.name[lang] || p.name.en;
      const card = document.createElement("article");
      card.className = "product-card";

      const media = document.createElement("div");
      media.className = "product-media";
      const img = document.createElement("img");
      img.src = "./assets/img/" + p.img;
      img.alt = name;
      img.loading = "lazy";
      media.appendChild(img);

      const overlay = document.createElement("div");
      overlay.className = "product-overlay";
      const overlayBtn = document.createElement("a");
      overlayBtn.className = "btn";
      overlayBtn.href = waLink(name);
      overlayBtn.target = "_blank";
      overlayBtn.rel = "noopener";
      overlayBtn.textContent = t("inquire");
      overlay.appendChild(overlayBtn);
      media.appendChild(overlay);

      const info = document.createElement("div");
      info.className = "product-info";
      const cat = document.createElement("div");
      cat.className = "product-cat";
      cat.textContent = t(catKey[p.cat]);
      const title = document.createElement("div");
      title.className = "product-name";
      title.textContent = name;
      const inquiry = document.createElement("a");
      inquiry.className = "product-inquiry";
      inquiry.href = waLink(name);
      inquiry.target = "_blank";
      inquiry.rel = "noopener";
      inquiry.textContent = t("inquire") + " →";
      info.append(cat, title, inquiry);

      card.append(media, info);
      grid.appendChild(card);
    });
  }

  /* ---------- 应用语言 ---------- */
  function applyLang() {
    const meta = LANGS.find((l) => l.code === lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = meta.dir;
    document.title = t("title");
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    $("#brandMain").textContent = lang === "zh" ? CONFIG.brandCN : CONFIG.brand;
    $("#footerBrand").textContent = lang === "zh" ? CONFIG.brandCN : CONFIG.brand;

    // 联系方式
    $("#headerWa").href = waLink();
    $("#heroWa").href = waLink();
    $("#contactWa").href = waLink();
    $("#waNumber").textContent = "+" + CONFIG.whatsapp;
    $("#contactEmail").href = "mailto:" + CONFIG.email;
    $("#emailValue").textContent = CONFIG.email;
    $("#contactFb").href = CONFIG.facebook;
    $("#contactX").href = CONFIG.x;
    $("#addressValue").textContent = CONFIG.address[lang] || CONFIG.address.en;

    renderLangSwitch();
    renderTabs();
    renderProducts();
  }

  /* ---------- 返回顶部 ---------- */
  const backTop = $("#backTop");
  window.addEventListener("scroll", () => {
    backTop.classList.toggle("is-visible", window.scrollY > 600);
  }, { passive: true });
  backTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- 导航当前区块高亮 ---------- */
  const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) =>
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id)
        );
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach((s) => io.observe(s));
  }

  $("#year").textContent = new Date().getFullYear();
  applyLang();
})();
