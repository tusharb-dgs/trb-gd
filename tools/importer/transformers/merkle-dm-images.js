/* eslint-disable */
/* global WebImporter */

/**
 * Merkle Dynamic Media / Scene7 transformer (afterTransform only).
 * Rewrites Scene7 / DM Open API <img> into anchors that survive markdown:
 * - Unlinked: <a href="DM-URL" title="alt">DM-URL</a> (title omitted when alt empty)
 * - Linked (image is sole meaningful content of a link): keep href, title = DM-URL,
 *   link text = alt or "Image without alt text".
 * Mixed-content anchors are skipped with a warning.
 */

const EMPTY_ALT_SENTINEL = 'Image without alt text';

function detectDynamicMediaUrl(urlStr) {
  if (typeof urlStr !== 'string') return false;
  if (!/^(https?:\/\/|\/\/)/i.test(urlStr)) return false;
  let u;
  try { u = new URL(urlStr, 'https://x/'); } catch (e) { return false; }
  if (u.pathname.startsWith('/is/image/')) return 'scene7';
  if (/^delivery-p\d+-e\d+\.adobeaemcloud\.com$/.test(u.hostname)
    && u.pathname.startsWith('/adobe/assets/urn:')) {
    return 'dm-openapi';
  }
  return false;
}

function isDynamicMediaImageUrl(urlStr) {
  const family = detectDynamicMediaUrl(urlStr);
  if (family !== 'dm-openapi') return family === 'scene7';
  const { pathname } = new URL(urlStr, 'https://x/');
  return /^\/adobe\/assets\/urn:[^/]+\/(original\/)?as\/[^/]+$/.test(pathname)
    && !/\.(mp4|m4v|mov|webm|m3u8|mpd)$/i.test(pathname);
}

function imgSrc(img) {
  return img.getAttribute('src') || img.getAttribute('data-src') || '';
}

/** True when the image (plus wrapping picture) is the only meaningful content of the link. */
function isSoleContent(a, img) {
  if (a.textContent.trim() !== '') return false;
  const others = [...a.querySelectorAll('img, video, svg, iframe')].filter((n) => n !== img);
  return others.length === 0;
}

export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  const document = element.ownerDocument;

  [...element.querySelectorAll('img')].forEach((img) => {
    const src = imgSrc(img);
    if (!isDynamicMediaImageUrl(src)) return;
    const alt = (img.getAttribute('alt') || '').trim();
    const picture = img.closest('picture');
    const target = picture && picture.contains(img) ? picture : img;
    const link = img.closest('a');

    if (link) {
      if (!isSoleContent(link, img)) {
        // eslint-disable-next-line no-console
        console.warn(`[merkle-dm-images] skipped DM image inside mixed-content link: ${src}`);
        return;
      }
      link.setAttribute('title', src);
      link.textContent = alt || EMPTY_ALT_SENTINEL;
      return;
    }

    const a = document.createElement('a');
    a.setAttribute('href', src);
    if (alt) a.setAttribute('title', alt);
    a.textContent = src;
    target.replaceWith(a);
  });
}
