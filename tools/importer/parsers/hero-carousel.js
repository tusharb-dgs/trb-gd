/* eslint-disable */
/* global WebImporter */

/**
 * Parser: hero-carousel (merkle.com AEM teasercarousel).
 * Source: div.teasercarousel > .cmp-carousel__content > .cmp-carousel__item (one per slide).
 * Target (blocks/hero-carousel/hero-carousel.js): one row per slide
 *   | image | eyebrow (p) + title (h2) + description (p) | CTA link(s) |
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

export default function parse(element, { document }) {
  const cells = [];
  const slides = [...element.querySelectorAll('.cmp-carousel__item')];

  slides.forEach((slide) => {
    const imageCell = [];
    const img = buildImage(document, slide.querySelector('.cmp-teaser__image img, img.cmp-image__image'));
    if (img) imageCell.push(img);

    const textCell = [];
    const pretitle = slide.querySelector('.cmp-teaser__pretitle');
    if (clean(pretitle)) {
      const p = document.createElement('p');
      p.textContent = clean(pretitle);
      textCell.push(p);
    }

    const titleEl = slide.querySelector('.cmp-teaser__title');
    if (clean(titleEl)) {
      const h2 = document.createElement('h2');
      h2.textContent = clean(titleEl);
      textCell.push(h2);
    }

    const descEl = slide.querySelector('.cmp-teaser__description');
    if (descEl) {
      const paras = [...descEl.querySelectorAll(':scope > p')].filter((p) => clean(p));
      if (paras.length) {
        paras.forEach((para) => {
          const p = document.createElement('p');
          p.textContent = clean(para);
          textCell.push(p);
        });
      } else if (clean(descEl)) {
        const p = document.createElement('p');
        p.textContent = clean(descEl);
        textCell.push(p);
      }
    }

    const ctaCell = [];
    slide.querySelectorAll('.cmp-teaser__action-container a[href]').forEach((link) => {
      const label = clean(link.querySelector('.cmp-button__text') || link);
      if (!label) return;
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', absUrl(link.getAttribute('href')));
      a.textContent = label;
      p.append(a);
      ctaCell.push(p);
    });

    if (!imageCell.length && !textCell.length && !ctaCell.length) return;
    cells.push([imageCell, textCell, ctaCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-carousel', cells });
  element.replaceWith(block);
}
