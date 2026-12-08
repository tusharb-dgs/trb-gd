/* eslint-disable */
/* global WebImporter */

/**
 * Merkle cleanup transformer.
 * - beforeTransform: strip global chrome (header, footer, OneTrust, skip links,
 *   hidden page h1, third-party iframes/recaptcha), drop decorative <hr class="solid">
 *   inside teasers (they would otherwise become section breaks), and flatten the
 *   default-content teasers into plain heading / paragraph / CTA paragraph.
 * - afterTransform: final cleanup of non-authorable leftovers and tracking attributes.
 */

function text(el) {
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}

/**
 * Turn an AEM large teaser (default content) into plain h2 + p (+ CTA paragraph).
 * The outer div.teaser element is kept so section selectors still match.
 */
function flattenTeaser(teaser, document) {
  const titleEl = teaser.querySelector('.cmp-teaser__title');
  const descEl = teaser.querySelector('.cmp-teaser__description');
  const links = [...teaser.querySelectorAll('.cmp-teaser__action-container a.cmp-teaser__action-link')];
  if (!titleEl && !descEl && links.length === 0) return;

  const out = [];

  if (titleEl) {
    const level = /^H[1-6]$/.test(titleEl.tagName) ? titleEl.tagName.toLowerCase() : 'h2';
    const h = document.createElement(level);
    h.textContent = text(titleEl);
    out.push(h);
  }

  if (descEl) {
    const paras = [...descEl.querySelectorAll(':scope > p')];
    if (paras.length) {
      paras.forEach((p) => {
        p.removeAttribute('class');
        out.push(p);
      });
    } else if (text(descEl)) {
      const p = document.createElement('p');
      p.innerHTML = descEl.innerHTML.trim();
      out.push(p);
    }
  }

  // One paragraph per CTA: the project's decorateButtons only buttonizes a link that is alone in its <p>.
  links.forEach((link, i) => {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', link.getAttribute('href') || '');
    a.textContent = text(link.querySelector('.cmp-button__text') || link);
    const secondary = link.classList.contains('cta-secondary') || (i > 0 && !link.classList.contains('cta-primary'));
    const wrap = document.createElement(secondary ? 'em' : 'strong');
    wrap.append(a);
    p.append(wrap);
    out.push(p);
  });

  teaser.replaceChildren(...out);
}

export default function transform(hookName, element, payload) {
  const document = element.ownerDocument;

  if (hookName === 'beforeTransform') {
    // Global chrome
    WebImporter.DOMUtils.remove(element, [
      'div.mer-header-space',
      'header.experiencefragment',
      'footer.experiencefragment',
      'a.screenreader-header',
      'h1.visually-hidden',
      '#onetrust-consent-sdk',
      '#onetrust-banner-sdk',
      '#onetrust-pc-sdk',
      '#ot-sdk-btn-floating',
      '.onetrust-pc-dark-filter',
      '.grecaptcha-badge',
      'iframe',
      'script',
      'style',
      'noscript',
      'link',
    ]);

    // Decorative separators inside teasers would become section breaks.
    element.querySelectorAll('div.teaser hr.solid, .cmp-teaser hr').forEach((hr) => hr.remove());

    // Default-content teasers (rc3, rc4a, rc4b) -> plain heading/paragraph/CTA.
    element
      .querySelectorAll('div.teaser.cmp-teaser-layout-large.content-center')
      .forEach((teaser) => flattenTeaser(teaser, document));
  }

  if (hookName === 'afterTransform') {
    // Leftover interactive chrome not consumed by parsers.
    WebImporter.DOMUtils.remove(element, [
      '.cmp-carousel__actions',
      'ol.cmp-carousel__indicators',
      'button.mer-carousel-btn',
      '.cmp-video__player__controls__playbtn',
      '#onetrust-consent-sdk',
      'iframe',
      'script',
      'style',
      'noscript',
      'link',
    ]);

    // Relative source links (e.g. default-content CTAs) would 404 on EDS: point them at the source site.
    const base = payload?.params?.originalURL || 'https://www.merkle.com/';
    element.querySelectorAll('a[href^="/"]').forEach((a) => {
      if (a.getAttribute('href').startsWith('//')) return;
      try { a.setAttribute('href', new URL(a.getAttribute('href'), base).href); } catch (e) { /* keep */ }
    });

    // Tracking / framework attributes.
    element.querySelectorAll('*').forEach((el) => {
      [...el.attributes].forEach((attr) => {
        const n = attr.name;
        if (n.startsWith('data-cmp-') || n === 'data-cmp-data-layer' || n.startsWith('data-track')
          || n === 'onclick' || n === 'data-ot-ignore') {
          el.removeAttribute(n);
        }
      });
    });
  }
}
