import { createOptimizedPicture } from '../../scripts/aem.js';

function buildCard(row) {
  const item = document.createElement('li');
  item.className = 'feature-cards-card';

  const authoredLink = row.querySelector('a[href]');
  const cardLink = document.createElement(authoredLink ? 'a' : 'div');
  cardLink.className = 'feature-cards-link';
  if (authoredLink) cardLink.setAttribute('href', authoredLink.getAttribute('href'));

  [...row.querySelectorAll('a[href]')].forEach((link, index) => {
    const label = document.createElement('span');
    label.className = index === 0 ? 'feature-cards-cta-label' : 'feature-cards-inline-label';
    label.append(...link.childNodes);
    link.replaceWith(label);
  });

  const picture = row.querySelector('picture');
  const imageCell = picture && [...row.children].find((cell) => cell.contains(picture));
  const image = document.createElement('div');
  image.className = 'feature-cards-image';

  if (picture) {
    const img = picture.querySelector('img');
    if (img) {
      image.append(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
    } else {
      image.append(picture);
    }
    picture.remove();
  }

  const content = document.createElement('div');
  content.className = 'feature-cards-content';
  let textCellIndex = 0;

  [...row.children].forEach((cell) => {
    if (cell === imageCell && !cell.textContent.trim() && !cell.children.length) return;

    if (cell.querySelector('.feature-cards-cta-label')) {
      cell.classList.add('feature-cards-cta');
    } else if (cell.querySelector('h1, h2, h3, h4, h5, h6')) {
      cell.classList.add('feature-cards-title');
    } else {
      cell.classList.add(textCellIndex === 0 ? 'feature-cards-category' : 'feature-cards-title');
      textCellIndex += 1;
    }

    content.append(cell);
  });

  if (picture) cardLink.append(image);
  cardLink.append(content);
  item.append(cardLink);
  return item;
}

function buildCaseStudyCarousel(block, rows) {
  const carousel = document.createElement('div');
  carousel.className = 'feature-cards-carousel';

  const headingRow = rows[0] && !rows[0].querySelector('picture, a[href]') ? rows.shift() : null;
  const intro = document.createElement('div');
  intro.className = 'feature-cards-carousel-intro';

  if (headingRow && headingRow.textContent.trim()) {
    const heading = document.createElement('h2');
    heading.className = 'feature-cards-carousel-heading';
    heading.textContent = headingRow.textContent.trim();
    intro.append(heading);
  }

  const navigation = document.createElement('div');
  navigation.className = 'feature-cards-carousel-navigation';

  const previous = document.createElement('button');
  previous.type = 'button';
  previous.className = 'feature-cards-carousel-previous';
  previous.setAttribute('aria-label', 'Previous case studies');
  previous.textContent = '\u2039';

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'feature-cards-carousel-next';
  next.setAttribute('aria-label', 'Next case studies');
  next.textContent = '\u203a';
  navigation.append(previous, next);
  intro.append(navigation);

  const viewport = document.createElement('div');
  viewport.className = 'feature-cards-carousel-viewport';
  viewport.setAttribute('role', 'region');
  viewport.setAttribute('aria-label', 'Case study cards');
  viewport.tabIndex = 0;

  const cards = document.createElement('ul');
  cards.className = 'feature-cards-list';
  rows.forEach((row) => cards.append(buildCard(row)));
  viewport.append(cards);
  carousel.append(intro, viewport);

  const updateNavigation = () => {
    previous.disabled = viewport.scrollLeft <= 1;
    next.disabled = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 1;
  };
  const scroll = (direction) => {
    const firstCard = cards.firstElementChild;
    if (!firstCard) return;
    const gap = parseFloat(getComputedStyle(cards).columnGap) || 0;
    const distance = firstCard.getBoundingClientRect().width + gap;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    viewport.scrollBy({ left: direction * distance, behavior });
  };

  previous.addEventListener('click', () => scroll(-1));
  next.addEventListener('click', () => scroll(1));
  viewport.addEventListener('scroll', updateNavigation, { passive: true });
  window.addEventListener('resize', updateNavigation, { passive: true });
  requestAnimationFrame(updateNavigation);

  const section = block.closest('.section');
  if (section) section.classList.add('feature-cards-case-study');

  block.replaceChildren(carousel);
}

export default function decorate(block) {
  const rows = [...block.children];
  if (block.classList.contains('casestudy')) {
    buildCaseStudyCarousel(block, rows);
    return;
  }

  const cards = document.createElement('ul');
  rows.forEach((row) => cards.append(buildCard(row)));
  block.replaceChildren(cards);
}
