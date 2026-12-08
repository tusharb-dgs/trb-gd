import { readBlockConfig } from '../../scripts/aem.js';

function normalizePath(value) {
  if (!value) return null;

  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    return url.pathname.replace(/\/+$/, '') || '/';
  } catch {
    return null;
  }
}

function isDirectChild(path, parentPath) {
  const articlePath = normalizePath(path);
  if (!articlePath || articlePath === parentPath) return false;

  const prefix = parentPath === '/' ? '/' : `${parentPath}/`;
  if (!articlePath.startsWith(prefix)) return false;

  return !articlePath.slice(prefix.length).includes('/');
}

function getArticleTitle(article, path) {
  const title = typeof article.title === 'string' ? article.title.trim() : '';
  if (title) return title;
  return path.split('/').filter(Boolean).pop().replace(/[-_]/g, ' ');
}

function createArticle(article, path) {
  const item = document.createElement('li');
  const card = document.createElement('article');
  card.className = 'article-list-card';

  const imagePath = typeof article.image === 'string' ? article.image.trim() : '';
  if (imagePath) {
    const imageLink = document.createElement('a');
    imageLink.className = 'article-list-image-link';
    imageLink.href = path;

    const image = document.createElement('img');
    image.src = new URL(imagePath, window.location.origin).href;
    image.alt = '';
    image.loading = 'lazy';
    imageLink.append(image);
    card.append(imageLink);
  }

  const content = document.createElement('div');
  content.className = 'article-list-content';

  const heading = document.createElement('h3');
  const link = document.createElement('a');
  link.href = path;
  link.textContent = getArticleTitle(article, path);
  heading.append(link);
  content.append(heading);

  const metadataFields = [
    ['Published', article.datePublished],
    ['Author', article.author],
    ['Template', article.template],
  ].filter(([, value]) => typeof value === 'string' && value.trim());

  if (metadataFields.length) {
    const metadata = document.createElement('dl');
    metadata.className = 'article-list-metadata';
    metadataFields.forEach(([label, value]) => {
      const term = document.createElement('dt');
      term.textContent = label;
      const detail = document.createElement('dd');
      detail.textContent = value.trim();
      metadata.append(term, detail);
    });
    content.append(metadata);
  }

  card.append(content);
  item.append(card);
  return item;
}

function showMessage(block, message, className) {
  const paragraph = document.createElement('p');
  paragraph.className = className;
  paragraph.textContent = message;
  block.replaceChildren(paragraph);
}

export default async function decorate(block) {
  const config = readBlockConfig(block);
  const parentPath = normalizePath(config.parent);

  if (!parentPath) {
    const error = new Error('Article list requires a valid same-site parent path.');
    // eslint-disable-next-line no-console
    console.error(error);
    showMessage(block, 'Configure a valid parent path for this article list.', 'article-list-error');
    return;
  }

  try {
    const indexPath = parentPath === '/' ? '/query-index.json' : `${parentPath}/query-index.json`;
    const response = await fetch(indexPath);
    if (!response.ok) {
      throw new Error(`Query index request failed with status ${response.status}.`);
    }

    const index = await response.json();
    if (!Array.isArray(index.data)) {
      throw new Error('Query index response does not contain an article data array.');
    }

    const articles = index.data
      .filter((article) => article && isDirectChild(article.path, parentPath))
      .map((article) => ({ article, path: normalizePath(article.path) }));

    if (!articles.length) {
      showMessage(block, 'No articles found.', 'article-list-empty');
      return;
    }

    const list = document.createElement('ul');
    articles.forEach(({ article, path }) => list.append(createArticle(article, path)));
    block.replaceChildren(list);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Article list failed to load', error);
    showMessage(block, 'Articles could not be loaded. Please try again later.', 'article-list-error');
  }
}
