import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  const items = document.createElement('ul');

  [...block.children].forEach((row) => {
    const item = document.createElement('li');
    const picture = row.querySelector('picture');
    const imageCell = picture && [...row.children].find((cell) => cell.contains(picture));

    if (picture) {
      const img = picture.querySelector('img');
      const image = document.createElement('div');
      image.className = 'teaser-image';
      if (img) {
        image.append(createOptimizedPicture(img.src, img.alt, false, [{ width: '400' }]));
      } else {
        image.append(picture);
      }
      picture.remove();
      item.append(image);
    }

    const content = document.createElement('div');
    content.className = 'teaser-content';
    let textCellIndex = 0;

    [...row.children].forEach((cell) => {
      if (cell === imageCell && !cell.textContent.trim() && !cell.querySelector('picture, img')) return;

      if (cell.querySelector('h1, h2, h3, h4, h5, h6')) {
        cell.classList.add('teaser-title');
      } else {
        cell.classList.add(textCellIndex === 0 ? 'teaser-title' : 'teaser-description');
      }

      textCellIndex += 1;
      content.append(cell);
    });

    item.append(content);
    items.append(item);
  });

  const section = block.closest('.section');
  if (section) section.classList.add('teaser-section');

  block.replaceChildren(items);
}
