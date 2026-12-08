/* eslint-disable */
/* global WebImporter */

/**
 * Parser: feature-cards-casestudy (merkle.com "Our work in action" list cards carousel).
 * Source: div.listcards.teasergallerylist > h2.mer-lc-headline + ul.mer-carousel-items > li.cmp-list__item
 * Target: block "Feature Cards (casestudy)" (blocks/feature-cards/feature-cards.js casestudy branch)
 *   row 1: | heading text | (empty) | (empty) | (empty) |   (no image / link -> used as carousel heading)
 *   rows : | image | category (p) | title (p) | CTA (p > a[href]) |
 */

const ORIGIN = 'https://www.merkle.com';

function absUrl(url) {
  if (!url) return '';
  const trimmed = url.trim();
  if (/^(https?:|mailto:|tel:|#)/i.test(trimmed)) return trimmed;
  try {
    return new URL(trimmed, ORIGIN).href;
  } catch (e) {
    return trimmed;
  }
}

function clean(el) {
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}

function buildImage(document, img) {
  if (!img) return null;
  const src = img.getAttribute('src') || img.getAttribute('data-src') || '';
  if (!src) return null;
  const out = document.createElement('img');
  out.setAttribute('src', absUrl(src));
  out.setAttribute('alt', img.getAttribute('alt') || '');
  return out;
}

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

function buildCardRow(document, card) {
  const link = card.querySelector('a.mer-clickabkle-wrapper[href], a[href]');
  const href = link ? absUrl(link.getAttribute('href')) : '';

  const imageCell = [];
  const img = buildImage(document, card.querySelector('.mer-fc-img_wrapper img, .cmp-teaser__image img, img'));
  if (img) imageCell.push(img);

  const categoryText = clean(card.querySelector('.cmp-teaser__pretitle'));
  const categoryCell = categoryText ? [para(document, categoryText)] : [];

  const titleText = clean(card.querySelector('.cmp-teaser__title'));
  const titleCell = titleText ? [para(document, titleText)] : [];

  const ctaCell = [];
  const ctaText = clean(card.querySelector('.mer-teaser__action-container .mer-link-text, .mer-teaser__action-container'));
  if (href) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', href);
    a.textContent = ctaText || titleText || href;
    p.append(a);
    ctaCell.push(p);
  } else if (ctaText) {
    ctaCell.push(para(document, ctaText));
  }

  if (!imageCell.length && !categoryCell.length && !titleCell.length && !ctaCell.length) return null;
  return [imageCell, categoryCell, titleCell, ctaCell];
}

export default function parse(element, { document }) {
  const cells = [];

  const headingText = clean(element.querySelector('.mer-lc-headline, h2'));
  if (headingText) {
    cells.push([[para(document, headingText)], '', '', '']);
  }

  const cards = [...element.querySelectorAll('li.cmp-list__item')]
    .map((li) => li.querySelector('.featuredcard') || li);

  cards.forEach((card) => {
    const row = buildCardRow(document, card);
    if (row) cells.push(row);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Feature Cards (casestudy)', cells });
  element.replaceWith(block);
}
