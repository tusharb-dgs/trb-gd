/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-home.js
  var import_home_exports = {};
  __export(import_home_exports, {
    default: () => import_home_default
  });

  // tools/importer/parsers/hero-carousel.js
  var ORIGIN = "https://www.merkle.com";
  function absUrl(url) {
    if (!url) return "";
    const trimmed = url.trim();
    if (/^(https?:|mailto:|tel:|#)/i.test(trimmed)) return trimmed;
    try {
      return new URL(trimmed, ORIGIN).href;
    } catch (e) {
      return trimmed;
    }
  }
  function clean(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function buildImage(document, img) {
    if (!img) return null;
    const src = img.getAttribute("src") || img.getAttribute("data-src") || "";
    if (!src) return null;
    const out = document.createElement("img");
    out.setAttribute("src", absUrl(src));
    out.setAttribute("alt", img.getAttribute("alt") || "");
    return out;
  }
  function parse(element, { document }) {
    const cells = [];
    const slides = [...element.querySelectorAll(".cmp-carousel__item")];
    slides.forEach((slide) => {
      const imageCell = [];
      const img = buildImage(document, slide.querySelector(".cmp-teaser__image img, img.cmp-image__image"));
      if (img) imageCell.push(img);
      const textCell = [];
      const pretitle = slide.querySelector(".cmp-teaser__pretitle");
      if (clean(pretitle)) {
        const p = document.createElement("p");
        p.textContent = clean(pretitle);
        textCell.push(p);
      }
      const titleEl = slide.querySelector(".cmp-teaser__title");
      if (clean(titleEl)) {
        const h2 = document.createElement("h2");
        h2.textContent = clean(titleEl);
        textCell.push(h2);
      }
      const descEl = slide.querySelector(".cmp-teaser__description");
      if (descEl) {
        const paras = [...descEl.querySelectorAll(":scope > p")].filter((p) => clean(p));
        if (paras.length) {
          paras.forEach((para4) => {
            const p = document.createElement("p");
            p.textContent = clean(para4);
            textCell.push(p);
          });
        } else if (clean(descEl)) {
          const p = document.createElement("p");
          p.textContent = clean(descEl);
          textCell.push(p);
        }
      }
      const ctaCell = [];
      slide.querySelectorAll(".cmp-teaser__action-container a[href]").forEach((link) => {
        const label = clean(link.querySelector(".cmp-button__text") || link);
        if (!label) return;
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", absUrl(link.getAttribute("href")));
        a.textContent = label;
        p.append(a);
        ctaCell.push(p);
      });
      if (!imageCell.length && !textCell.length && !ctaCell.length) return;
      cells.push([imageCell, textCell, ctaCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-carousel", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/feature-cards.js
  var ORIGIN2 = "https://www.merkle.com";
  function absUrl2(url) {
    if (!url) return "";
    const trimmed = url.trim();
    if (/^(https?:|mailto:|tel:|#)/i.test(trimmed)) return trimmed;
    try {
      return new URL(trimmed, ORIGIN2).href;
    } catch (e) {
      return trimmed;
    }
  }
  function clean2(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function buildImage2(document, img) {
    if (!img) return null;
    const src = img.getAttribute("src") || img.getAttribute("data-src") || "";
    if (!src) return null;
    const out = document.createElement("img");
    out.setAttribute("src", absUrl2(src));
    out.setAttribute("alt", img.getAttribute("alt") || "");
    return out;
  }
  function para(document, text2) {
    const p = document.createElement("p");
    p.textContent = text2;
    return p;
  }
  function buildCardRow(document, card) {
    const link = card.querySelector("a.mer-clickabkle-wrapper[href], a[href]");
    const href = link ? absUrl2(link.getAttribute("href")) : "";
    const imageCell = [];
    const img = buildImage2(document, card.querySelector(".mer-fc-img_wrapper img, .cmp-teaser__image img, img"));
    if (img) imageCell.push(img);
    const categoryText = clean2(card.querySelector(".cmp-teaser__pretitle"));
    const categoryCell = categoryText ? [para(document, categoryText)] : [];
    const titleText = clean2(card.querySelector(".cmp-teaser__title"));
    const titleCell = titleText ? [para(document, titleText)] : [];
    const ctaCell = [];
    const ctaText = clean2(card.querySelector(".mer-teaser__action-container .mer-link-text, .mer-teaser__action-container"));
    if (href) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", href);
      a.textContent = ctaText || titleText || href;
      p.append(a);
      ctaCell.push(p);
    } else if (ctaText) {
      ctaCell.push(para(document, ctaText));
    }
    if (!imageCell.length && !categoryCell.length && !titleCell.length && !ctaCell.length) return null;
    return [imageCell, categoryCell, titleCell, ctaCell];
  }
  function parse2(element, { document }) {
    const cells = [];
    const cards = [...element.querySelectorAll("li.cmp-list__item")].map((li) => li.querySelector(".featuredcard") || li);
    cards.forEach((card) => {
      const row = buildCardRow(document, card);
      if (row) cells.push(row);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "feature-cards", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/teaser.js
  var ORIGIN3 = "https://www.merkle.com";
  var ITEM_SELECTOR = "div.container.responsivegrid.text-left";
  function absUrl3(url) {
    if (!url) return "";
    const trimmed = url.trim();
    if (/^(https?:|mailto:|tel:|#)/i.test(trimmed)) return trimmed;
    try {
      return new URL(trimmed, ORIGIN3).href;
    } catch (e) {
      return trimmed;
    }
  }
  function clean3(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function buildImage3(document, img) {
    if (!img) return null;
    let src = img.getAttribute("src") || img.getAttribute("data-src") || "";
    if (!src) return null;
    src = src.replace(/wid=(%7B|\{)\.width(%7D|\})/i, "wid=1600");
    const out = document.createElement("img");
    out.setAttribute("src", absUrl3(src));
    out.setAttribute("alt", img.getAttribute("alt") || "");
    return out;
  }
  function para2(document, text2) {
    const p = document.createElement("p");
    p.textContent = text2;
    return p;
  }
  function buildRow(document, item) {
    const imageCell = [];
    const img = buildImage3(document, item.querySelector(".image img, .cmp-image img, img"));
    if (img) imageCell.push(img);
    const textRoot = item.querySelector(".cmp-text") || item;
    const titleEl = textRoot.querySelector("h1, h2, h3, h4, h5, h6");
    const titleText = clean3(titleEl);
    const titleCell = titleText ? [para2(document, titleText)] : [];
    const descCell = [...textRoot.querySelectorAll("p")].filter((p) => clean3(p) && !(titleEl && titleEl.contains(p))).map((p) => para2(document, clean3(p)));
    if (!imageCell.length && !titleCell.length && !descCell.length) return null;
    return [imageCell, titleCell, descCell];
  }
  function parse3(element, { document }) {
    if (!element.parentElement) return;
    const parent = element.parentElement;
    const siblings = [...parent.children].filter((el) => el.matches(ITEM_SELECTOR));
    const items = siblings.length ? siblings : [element];
    const cells = [];
    items.forEach((item) => {
      const row = buildRow(document, item);
      if (row) cells.push(row);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "teaser", cells });
    items.forEach((item) => {
      if (item !== element) item.remove();
    });
    element.replaceWith(block);
  }

  // tools/importer/parsers/embed-video.js
  var ORIGIN4 = "https://www.merkle.com";
  var FALLBACK_COVER = "https://assets.merkle.com/is/image/merkle/merkle-sizzle-reel-cover-2025";
  var FALLBACK_ALT = "Merkle sizzle reel";
  function absUrl4(url) {
    if (!url) return "";
    const trimmed = url.trim();
    if (/^(https?:|mailto:|tel:|#)/i.test(trimmed)) return trimmed;
    try {
      return new URL(trimmed, ORIGIN4).href;
    } catch (e) {
      return trimmed;
    }
  }
  function readDataVideo(player) {
    if (!player) return [];
    const attrs = ["data-video-tablet", "data-video-desktop", "data-video-mobile", "data-video-tv"];
    for (const name of attrs) {
      const raw = player.getAttribute(name);
      if (!raw) continue;
      try {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) return arr;
      } catch (e) {
      }
    }
    return [];
  }
  function parse4(element, { document }) {
    const player = element.matches(".cmp-video") ? element : element.querySelector(".cmp-video");
    const video = element.querySelector("video");
    const dataVideo = readDataVideo(player);
    const sourceEl = element.querySelector("video source[src], source.cmp-video-source");
    let videoUrl = sourceEl && sourceEl.getAttribute("src") || video && video.getAttribute("src") || dataVideo.find((u) => /\.(mp4|webm|ogg)(\?|$)/i.test(u)) || "";
    videoUrl = absUrl4(videoUrl);
    const stripPreset = (u) => u.replace(/(\/is\/image\/[^?]*?):[^/?:]+(\?.*)?$/, "$1$2");
    let coverSrc = video && video.getAttribute("poster") || "";
    if (!coverSrc) coverSrc = dataVideo.find((u) => /\/is\/image\//.test(u)) || "";
    coverSrc = coverSrc ? stripPreset(coverSrc) : FALLBACK_COVER;
    const imageCell = [];
    const img = document.createElement("img");
    img.setAttribute("src", absUrl4(coverSrc));
    img.setAttribute("alt", video && (video.getAttribute("title") || "").trim() || FALLBACK_ALT);
    imageCell.push(img);
    const linkCell = [];
    if (videoUrl) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", videoUrl);
      a.textContent = videoUrl;
      p.append(a);
      linkCell.push(p);
    }
    const cells = [[imageCell, linkCell]];
    const block = WebImporter.Blocks.createBlock(document, { name: "embed-video", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/feature-cards-casestudy.js
  var ORIGIN5 = "https://www.merkle.com";
  function absUrl5(url) {
    if (!url) return "";
    const trimmed = url.trim();
    if (/^(https?:|mailto:|tel:|#)/i.test(trimmed)) return trimmed;
    try {
      return new URL(trimmed, ORIGIN5).href;
    } catch (e) {
      return trimmed;
    }
  }
  function clean4(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function buildImage4(document, img) {
    if (!img) return null;
    const src = img.getAttribute("src") || img.getAttribute("data-src") || "";
    if (!src) return null;
    const out = document.createElement("img");
    out.setAttribute("src", absUrl5(src));
    out.setAttribute("alt", img.getAttribute("alt") || "");
    return out;
  }
  function para3(document, text2) {
    const p = document.createElement("p");
    p.textContent = text2;
    return p;
  }
  function buildCardRow2(document, card) {
    const link = card.querySelector("a.mer-clickabkle-wrapper[href], a[href]");
    const href = link ? absUrl5(link.getAttribute("href")) : "";
    const imageCell = [];
    const img = buildImage4(document, card.querySelector(".mer-fc-img_wrapper img, .cmp-teaser__image img, img"));
    if (img) imageCell.push(img);
    const categoryText = clean4(card.querySelector(".cmp-teaser__pretitle"));
    const categoryCell = categoryText ? [para3(document, categoryText)] : [];
    const titleText = clean4(card.querySelector(".cmp-teaser__title"));
    const titleCell = titleText ? [para3(document, titleText)] : [];
    const ctaCell = [];
    const ctaText = clean4(card.querySelector(".mer-teaser__action-container .mer-link-text, .mer-teaser__action-container"));
    if (href) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", href);
      a.textContent = ctaText || titleText || href;
      p.append(a);
      ctaCell.push(p);
    } else if (ctaText) {
      ctaCell.push(para3(document, ctaText));
    }
    if (!imageCell.length && !categoryCell.length && !titleCell.length && !ctaCell.length) return null;
    return [imageCell, categoryCell, titleCell, ctaCell];
  }
  function parse5(element, { document }) {
    const cells = [];
    const headingText = clean4(element.querySelector(".mer-lc-headline, h2"));
    if (headingText) {
      cells.push([[para3(document, headingText)], "", "", ""]);
    }
    const cards = [...element.querySelectorAll("li.cmp-list__item")].map((li) => li.querySelector(".featuredcard") || li);
    cards.forEach((card) => {
      const row = buildCardRow2(document, card);
      if (row) cells.push(row);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "Feature Cards (casestudy)", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/merkle-cleanup.js
  function text(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function flattenTeaser(teaser, document) {
    const titleEl = teaser.querySelector(".cmp-teaser__title");
    const descEl = teaser.querySelector(".cmp-teaser__description");
    const links = [...teaser.querySelectorAll(".cmp-teaser__action-container a.cmp-teaser__action-link")];
    if (!titleEl && !descEl && links.length === 0) return;
    const out = [];
    if (titleEl) {
      const level = /^H[1-6]$/.test(titleEl.tagName) ? titleEl.tagName.toLowerCase() : "h2";
      const h = document.createElement(level);
      h.textContent = text(titleEl);
      out.push(h);
    }
    if (descEl) {
      const paras = [...descEl.querySelectorAll(":scope > p")];
      if (paras.length) {
        paras.forEach((p) => {
          p.removeAttribute("class");
          out.push(p);
        });
      } else if (text(descEl)) {
        const p = document.createElement("p");
        p.innerHTML = descEl.innerHTML.trim();
        out.push(p);
      }
    }
    links.forEach((link, i) => {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", link.getAttribute("href") || "");
      a.textContent = text(link.querySelector(".cmp-button__text") || link);
      const secondary = link.classList.contains("cta-secondary") || i > 0 && !link.classList.contains("cta-primary");
      const wrap = document.createElement(secondary ? "em" : "strong");
      wrap.append(a);
      p.append(wrap);
      out.push(p);
    });
    teaser.replaceChildren(...out);
  }
  function transform(hookName, element, payload) {
    var _a;
    const document = element.ownerDocument;
    if (hookName === "beforeTransform") {
      WebImporter.DOMUtils.remove(element, [
        "div.mer-header-space",
        "header.experiencefragment",
        "footer.experiencefragment",
        "a.screenreader-header",
        "h1.visually-hidden",
        "#onetrust-consent-sdk",
        "#onetrust-banner-sdk",
        "#onetrust-pc-sdk",
        "#ot-sdk-btn-floating",
        ".onetrust-pc-dark-filter",
        ".grecaptcha-badge",
        "iframe",
        "script",
        "style",
        "noscript",
        "link"
      ]);
      element.querySelectorAll("div.teaser hr.solid, .cmp-teaser hr").forEach((hr) => hr.remove());
      element.querySelectorAll("div.teaser.cmp-teaser-layout-large.content-center").forEach((teaser) => flattenTeaser(teaser, document));
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        ".cmp-carousel__actions",
        "ol.cmp-carousel__indicators",
        "button.mer-carousel-btn",
        ".cmp-video__player__controls__playbtn",
        "#onetrust-consent-sdk",
        "iframe",
        "script",
        "style",
        "noscript",
        "link"
      ]);
      const base = ((_a = payload == null ? void 0 : payload.params) == null ? void 0 : _a.originalURL) || "https://www.merkle.com/";
      element.querySelectorAll('a[href^="/"]').forEach((a) => {
        if (a.getAttribute("href").startsWith("//")) return;
        try {
          a.setAttribute("href", new URL(a.getAttribute("href"), base).href);
        } catch (e) {
        }
      });
      element.querySelectorAll("*").forEach((el) => {
        [...el.attributes].forEach((attr) => {
          const n = attr.name;
          if (n.startsWith("data-cmp-") || n === "data-cmp-data-layer" || n.startsWith("data-track") || n === "onclick" || n === "data-ot-ignore") {
            el.removeAttribute(n);
          }
        });
      });
    }
  }

  // tools/importer/transformers/merkle-sections.js
  var MARKER = "data-excat-section-id";
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const sections = payload && payload.template && payload.template.sections;
    if (!Array.isArray(sections) || sections.length < 2) return;
    const document = element.ownerDocument;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSectionElement(element, section);
        if (!el || !el.parentNode) continue;
        if (i === 0 && !section.style) continue;
        const hr = document.createElement("hr");
        if (section.style) hr.setAttribute(MARKER, section.id);
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        const anchor = marker || findSectionElement(element, section);
        if (!anchor || !anchor.parentNode) continue;
        const metadata = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        anchor.parentNode.insertBefore(metadata, anchor.nextSibling);
        if (marker) {
          if (i === 0) {
            marker.remove();
          } else {
            marker.removeAttribute(MARKER);
          }
        }
      }
    }
  }

  // tools/importer/import-home.js
  var PAGE_TEMPLATE = {
    "name": "home",
    "urls": [
      "https://www.merkle.com/"
    ],
    "representativeUrl": "https://www.merkle.com/",
    "description": "Merkle home page: hero carousel, featured content cards, capabilities teaser, sizzle video and case-study carousel. Imported to /merkle.",
    "urlPattern": "/",
    "blocks": [
      {
        "name": "hero-carousel",
        "instances": [
          "div.teasercarousel"
        ]
      },
      {
        "name": "feature-cards",
        "instances": [
          "div.teasergallerylist.mer-featured-tgl"
        ]
      },
      {
        "name": "teaser",
        "instances": [
          "div.container.responsivegrid.text-left"
        ]
      },
      {
        "name": "embed-video",
        "instances": [
          "div.video"
        ]
      },
      {
        "name": "feature-cards-casestudy",
        "instances": [
          "div.listcards.teasergallerylist"
        ]
      }
    ],
    "sections": [
      {
        "id": "rc2",
        "name": "Hero carousel",
        "selector": [
          ".blue-black-background:has(.teasercarousel)",
          "div.teasercarousel"
        ],
        "style": null,
        "blocks": [
          "hero-carousel"
        ],
        "defaultContent": []
      },
      {
        "id": "rc3",
        "name": "Our latest and greatest",
        "selector": [
          "div.teaser.cmp-teaser-layout-large.content-center:not(.cmp-teaser-blue-black)"
        ],
        "style": "center",
        "blocks": [
          "feature-cards"
        ],
        "defaultContent": [
          "div.teaser.cmp-teaser-layout-large.content-center:not(.cmp-teaser-blue-black)"
        ]
      },
      {
        "id": "rc4a",
        "name": "Built for the experience economy",
        "selector": [
          "div.teaser.cmp-teaser-blue-black.top-spacer-s"
        ],
        "style": "dark",
        "blocks": [
          "teaser"
        ],
        "defaultContent": [
          "div.teaser.cmp-teaser-blue-black.top-spacer-s"
        ]
      },
      {
        "id": "rc4b",
        "name": "Partnering with ambitious brands for 30+ years",
        "selector": [
          "div.teaser.cmp-teaser-blue-black.top-spacer-m"
        ],
        "style": "dark, center",
        "blocks": [
          "embed-video"
        ],
        "defaultContent": [
          "div.teaser.cmp-teaser-blue-black.top-spacer-m"
        ]
      },
      {
        "id": "rc4c",
        "name": "Our work in action",
        "selector": [
          "div.listcards.teasergallerylist"
        ],
        "style": "dark",
        "blocks": [
          "feature-cards-casestudy"
        ],
        "defaultContent": []
      }
    ]
  };
  var PATH_OVERRIDES = { "/": "/merkle", "/en/home": "/merkle" };
  var parsers = {
    "hero-carousel": parse,
    "feature-cards": parse2,
    teaser: parse3,
    "embed-video": parse4,
    "feature-cards-casestudy": parse5
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      matches.forEach((element) => {
        if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
        pageBlocks.push({ name: blockDef.name, selector, element });
      });
    };
    template.blocks.forEach((blockDef) => {
      const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
      (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
    });
    template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
    return pageBlocks;
  }
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  function createPageMetadata(main, document, params) {
    var _a;
    const getMeta = (sel) => {
      var _a2, _b;
      return ((_b = (_a2 = document.querySelector(sel)) == null ? void 0 : _a2.getAttribute("content")) == null ? void 0 : _b.trim()) || "";
    };
    const meta = {};
    const title = getMeta('meta[property="og:title"]') || ((_a = document.title) == null ? void 0 : _a.trim());
    if (title) meta.Title = title;
    const description = getMeta('meta[name="description"]') || getMeta('meta[property="og:description"]');
    if (description) meta.Description = description;
    const imageSrc = getMeta('meta[property="og:image"]');
    if (imageSrc) {
      const img = document.createElement("img");
      img.src = new URL(imageSrc, params.originalURL).href;
      meta.Image = img;
    }
    const keywords = getMeta('meta[name="keywords"]');
    if (keywords) meta.Keywords = keywords;
    if (Object.keys(meta).length) main.append(WebImporter.Blocks.getMetadataBlock(document, meta));
  }
  var import_home_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      createPageMetadata(main, document, params);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const overridden = PATH_OVERRIDES[rawPath || "/"];
      const path = WebImporter.FileUtils.sanitizePath(overridden || (rawPath === "" ? "/index" : rawPath));
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_home_exports);
})();
