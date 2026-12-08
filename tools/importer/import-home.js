/* eslint-disable */
/* global WebImporter */

import heroCarouselParser from './parsers/hero-carousel.js';
import featureCardsParser from './parsers/feature-cards.js';
import teaserParser from './parsers/teaser.js';
import embedVideoParser from './parsers/embed-video.js';
import featureCardsCasestudyParser from './parsers/feature-cards-casestudy.js';
import cleanupTransformer from './transformers/merkle-cleanup.js';
import sectionsTransformer from './transformers/merkle-sections.js';
// merkle-dm-images.js is intentionally not used: the project keeps Dynamic Media images as <img>
// (the DM auto-block would require editing scripts/aem.js, which this project forbids).

const PAGE_TEMPLATE = {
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

// The Merkle home page is authored at /merkle on this site, not /index.
const PATH_OVERRIDES = { '/': '/merkle', '/en/home': '/merkle' };

const parsers = {
  'hero-carousel': heroCarouselParser,
  'feature-cards': featureCardsParser,
  teaser: teaserParser,
  'embed-video': embedVideoParser,
  'feature-cards-casestudy': featureCardsCasestudyParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [cleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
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

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

// Metadata block: Title, Description, Image, Keywords.
function createPageMetadata(main, document, params) {
  const getMeta = (sel) => document.querySelector(sel)?.getAttribute('content')?.trim() || '';
  const meta = {};
  const title = getMeta('meta[property="og:title"]') || document.title?.trim();
  if (title) meta.Title = title;
  const description = getMeta('meta[name="description"]') || getMeta('meta[property="og:description"]');
  if (description) meta.Description = description;
  const imageSrc = getMeta('meta[property="og:image"]');
  if (imageSrc) {
    const img = document.createElement('img');
    img.src = new URL(imageSrc, params.originalURL).href;
    meta.Image = img;
  }
  const keywords = getMeta('meta[name="keywords"]');
  if (keywords) meta.Keywords = keywords;
  if (Object.keys(meta).length) main.append(WebImporter.Blocks.getMetadataBlock(document, meta));
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    createPageMetadata(main, document, params);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const overridden = PATH_OVERRIDES[rawPath || '/'];
    const path = WebImporter.FileUtils.sanitizePath(overridden || (rawPath === '' ? '/index' : rawPath));

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
