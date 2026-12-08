/* eslint-disable */
/* global WebImporter */

/**
 * Parser: teaser (merkle.com "Built for the experience economy" 4-up grid).
 * Source: 4 sibling div.container.responsivegrid.text-left containers, each with
 *   .image img + .cmp-text (h6 title + p description).
 * The instance selector matches each of the 4 siblings. The first match builds ONE
 * teaser block from all siblings and removes the others; later matches (already
 * detached) do nothing.
 * Target (blocks/teaser/teaser.js): one row per item
 *   | image | title (p) | description (p) |
 */

const ORIGIN = 'https://www.merkle.com';
const ITEM_SELECTOR = 'div.container.responsivegrid.text-left';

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
  let src = img.getAttribute('src') || img.getAttribute('data-src') || '';
  if (!src) return null;
  // AEM leaves an unresolved width template in some image URLs.
  src = src.replace(/wid=(%7B|\{)\.width(%7D|\})/i, 'wid=1600');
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

function buildRow(document, item) {
  const imageCell = [];
  const img = buildImage(document, item.querySelector('.image img, .cmp-image img, img'));
  if (img) imageCell.push(img);

  const textRoot = item.querySelector('.cmp-text') || item;
  const titleEl = textRoot.querySelector('h1, h2, h3, h4, h5, h6');
  const titleText = clean(titleEl);
  const titleCell = titleText ? [para(document, titleText)] : [];

  const descCell = [...textRoot.querySelectorAll('p')]
    .filter((p) => clean(p) && !(titleEl && titleEl.contains(p)))
    .map((p) => para(document, clean(p)));

  if (!imageCell.length && !titleCell.length && !descCell.length) return null;
  return [imageCell, titleCell, descCell];
}

export default function parse(element, { document }) {
  // Already consumed (and removed) by the first sibling's parse call.
  if (!element.parentElement) return;

  const parent = element.parentElement;
  const siblings = [...parent.children].filter((el) => el.matches(ITEM_SELECTOR));
  const items = siblings.length ? siblings : [element];

  const cells = [];
  items.forEach((item) => {
    const row = buildRow(document, item);
    if (row) cells.push(row);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'teaser', cells });
  items.forEach((item) => {
    if (item !== element) item.remove();
  });
  element.replaceWith(block);
}
