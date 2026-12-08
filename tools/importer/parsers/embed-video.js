/* eslint-disable */
/* global WebImporter */

/**
 * Parser: embed-video (merkle.com AEM video component with .mp4 source).
 * Source: div.video > .cmp-video > .cmp-video__player > video > source.cmp-video-source
 *   Cover image: video[poster] on the server markup, or the image URL in the
 *   .cmp-video data-video-{tablet,desktop,mobile,tv} JSON arrays ([mp4, image]).
 * Target (blocks/embed-video/embed-video.js, plain - no youtube variant): one row
 *   | cover image | video URL link |
 */

const ORIGIN = 'https://www.merkle.com';
// Cover recorded in the page analysis; used only when the DOM no longer exposes it.
const FALLBACK_COVER = 'https://assets.merkle.com/is/image/merkle/merkle-sizzle-reel-cover-2025';
const FALLBACK_ALT = 'Merkle sizzle reel';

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

function readDataVideo(player) {
  if (!player) return [];
  const attrs = ['data-video-tablet', 'data-video-desktop', 'data-video-mobile', 'data-video-tv'];
  for (const name of attrs) {
    const raw = player.getAttribute(name);
    if (!raw) continue;
    try {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr) && arr.length) return arr;
    } catch (e) {
      // ignore malformed JSON
    }
  }
  return [];
}

export default function parse(element, { document }) {
  const player = element.matches('.cmp-video') ? element : element.querySelector('.cmp-video');
  const video = element.querySelector('video');
  const dataVideo = readDataVideo(player);

  // Video URL: rendered <source>, then <video src>, then data-video-* entry.
  const sourceEl = element.querySelector('video source[src], source.cmp-video-source');
  let videoUrl = (sourceEl && sourceEl.getAttribute('src'))
    || (video && video.getAttribute('src'))
    || dataVideo.find((u) => /\.(mp4|webm|ogg)(\?|$)/i.test(u))
    || '';
  videoUrl = absUrl(videoUrl);

  // Cover image: video poster, then data-video-* image (preset stripped), then known cover.
  // Scene7 viewport presets (":Takeover-Image-Desktop") are stripped so the base cover is used.
  const stripPreset = (u) => u.replace(/(\/is\/image\/[^?]*?):[^/?:]+(\?.*)?$/, '$1$2');
  let coverSrc = (video && video.getAttribute('poster')) || '';
  if (!coverSrc) coverSrc = dataVideo.find((u) => /\/is\/image\//.test(u)) || '';
  coverSrc = coverSrc ? stripPreset(coverSrc) : FALLBACK_COVER;

  const imageCell = [];
  const img = document.createElement('img');
  img.setAttribute('src', absUrl(coverSrc));
  img.setAttribute('alt', (video && (video.getAttribute('title') || '').trim()) || FALLBACK_ALT);
  imageCell.push(img);

  const linkCell = [];
  if (videoUrl) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', videoUrl);
    a.textContent = videoUrl;
    p.append(a);
    linkCell.push(p);
  }

  const cells = [[imageCell, linkCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'embed-video', cells });
  element.replaceWith(block);
}
