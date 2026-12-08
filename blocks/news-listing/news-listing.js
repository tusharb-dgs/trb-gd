const DEFAULT_ENDPOINT = 'https://main--trb-da--tusharb-dgs.aem.live/news-api.json';
const SKELETON_COUNT = 8;
const OWN_HOSTS = [
  'main--trb-da--tusharb-dgs.aem.page',
  'main--trb-da--tusharb-dgs.aem.live',
  'localhost',
  '127.0.0.1',
];

/**
 * Reads the authored endpoint from the first cell (link href or plain text).
 * @param {Element} block
 * @returns {string}
 */
function readEndpoint(block) {
  const firstCell = block.querySelector(':scope > div > div');
  if (!firstCell) return DEFAULT_ENDPOINT;
  const link = firstCell.querySelector('a[href]');
  const value = (link ? link.getAttribute('href') : firstCell.textContent || '').trim();
  return value || DEFAULT_ENDPOINT;
}

/**
 * Resolves the endpoint, using a same-origin path for this site's own hosts
 * so it works on localhost, preview and live without CORS.
 * @param {string} raw
 * @returns {string|null}
 */
function resolveEndpoint(raw) {
  let url;
  try {
    url = new URL(raw, window.location.href);
  } catch (e) {
    return null;
  }
  if (!['http:', 'https:'].includes(url.protocol)) return null;
  const isOwnHost = OWN_HOSTS.includes(url.hostname)
    || url.hostname === window.location.hostname;
  if (isOwnHost) return `${url.pathname}${url.search}`;
  return url.href;
}

/**
 * Extracts rows from EDS sheet JSON (single or multi-sheet).
 * @param {object} json
 * @returns {object[]}
 */
function extractRows(json) {
  if (Array.isArray(json)) return json;
  if (!json || typeof json !== 'object') return [];
  if (Array.isArray(json.data)) return json.data;
  if (json[':type'] === 'multi-sheet') {
    const names = Array.isArray(json[':names']) ? json[':names'] : Object.keys(json);
    const first = names.find((n) => json[n] && Array.isArray(json[n].data));
    return first ? json[first].data : [];
  }
  return [];
}

function str(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

/** Returns the first non-empty value among the given keys (case-insensitive). */
function field(item, keys) {
  const lookup = Object.fromEntries(Object.entries(item).map(([k, v]) => [k.toLowerCase(), v]));
  const key = keys.find((k) => str(lookup[k.toLowerCase()]));
  return key ? str(lookup[key.toLowerCase()]) : '';
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
});

/**
 * Parses ISO dates (2026-06-01) and Excel serial dates as UTC.
 * @param {string} raw
 * @returns {Date|null}
 */
function parseDate(raw) {
  if (!raw) return null;
  if (/^\d{5}$/.test(raw)) {
    // spreadsheet serial date (days since 1899-12-30)
    return new Date(Date.UTC(1899, 11, 30) + Number(raw) * 86400000);
  }
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00Z` : raw;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Normalizes a data row into a news item.
 * @param {object} row
 * @returns {object|null}
 */
function toItem(row) {
  if (!row || typeof row !== 'object') return null;
  const title = field(row, ['Title', 'Headline']);
  if (!title) return null;
  const rawDate = field(row, ['Date', 'Published', 'Release Year']);
  return {
    title,
    rawDate,
    date: parseDate(rawDate),
    intro: field(row, ['Introduction', 'Description', 'Summary']),
    link: field(row, ['Link', 'URL', 'Path', 'Href']),
  };
}

/**
 * Builds one news item: date, headline and "Read more".
 * "Read more" links out when the item has a link, otherwise it reveals the introduction.
 * @param {object} item
 * @param {string} headingTag
 * @returns {HTMLLIElement}
 */
function buildItem(item, headingTag) {
  const li = el('li', 'news-listing-item');
  const body = el('article', 'news-listing-item-body');

  const text = el('div', 'news-listing-text');
  if (item.rawDate) {
    const time = el('time', 'news-listing-date', item.date ? DATE_FORMAT.format(item.date) : item.rawDate);
    if (item.date) time.dateTime = item.date.toISOString().slice(0, 10);
    text.append(time);
  }
  text.append(el(headingTag, 'news-listing-title', item.title));
  body.append(text);

  if (item.link) {
    const a = el('a', 'news-listing-more', 'Read more');
    a.href = item.link;
    a.setAttribute('aria-label', `Read more: ${item.title}`);
    body.append(a);
  } else if (item.intro) {
    const details = el('details', 'news-listing-details');
    const summary = el('summary', 'news-listing-more', 'Read more');
    details.append(summary, el('p', 'news-listing-intro', item.intro));
    body.append(details);
  }

  li.append(body);
  return li;
}

/**
 * Picks the item heading level one below the closest heading before the block,
 * so the page outline never skips a level.
 * @param {Element} block
 * @returns {string}
 */
function getHeadingTag(block) {
  const headings = [...document.querySelectorAll('main h1, main h2, main h3, main h4, main h5')]
    .filter((h) => !block.contains(h)
      // eslint-disable-next-line no-bitwise
      && (h.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING));
  const prev = headings.pop();
  const level = prev ? Math.min(Number(prev.tagName[1]) + 1, 6) : 2;
  return `h${level}`;
}

function buildSkeleton(list) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < SKELETON_COUNT; i += 1) {
    const li = el('li', 'news-listing-item news-listing-skeleton');
    li.setAttribute('aria-hidden', 'true');
    li.append(
      el('span', 'news-listing-skeleton-line news-listing-skeleton-date'),
      el('span', 'news-listing-skeleton-line'),
      el('span', 'news-listing-skeleton-line news-listing-skeleton-short'),
      el('span', 'news-listing-skeleton-line news-listing-skeleton-more'),
    );
    frag.append(li);
  }
  list.replaceChildren(frag);
}

/**
 * Decorates the news-listing block.
 * @param {Element} block
 */
export default async function decorate(block) {
  const endpoint = resolveEndpoint(readEndpoint(block));
  const headingTag = getHeadingTag(block);

  const list = el('ul', 'news-listing-list');
  list.setAttribute('role', 'list');
  list.setAttribute('aria-busy', 'true');
  const status = el('p', 'news-listing-status');
  status.setAttribute('role', 'status');
  status.textContent = 'Loading news…';

  buildSkeleton(list);
  block.replaceChildren(list, status);

  const showMessage = (message, state) => {
    list.replaceChildren();
    list.setAttribute('aria-busy', 'false');
    list.hidden = true;
    status.textContent = message;
    block.dataset.state = state;
  };

  if (!endpoint) {
    showMessage('The news source URL is invalid.', 'error');
    return;
  }

  try {
    const resp = await fetch(endpoint);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const items = extractRows(await resp.json()).map(toItem).filter(Boolean);

    if (!items.length) {
      showMessage('No news to show right now.', 'empty');
      return;
    }

    // newest first; undated items keep their order at the end
    items.sort((a, b) => {
      if (a.date && b.date) return b.date - a.date;
      if (a.date) return -1;
      if (b.date) return 1;
      return 0;
    });

    const frag = document.createDocumentFragment();
    items.forEach((item) => frag.append(buildItem(item, headingTag)));
    list.replaceChildren(frag);
    list.setAttribute('aria-busy', 'false');
    status.textContent = `${items.length} news item${items.length === 1 ? '' : 's'} loaded.`;
    block.dataset.state = 'loaded';
  } catch (e) {
    showMessage('Sorry, the news could not be loaded. Please try again later.', 'error');
  }
}
