export default function decorate(block) {
  if (block.firstElementChild?.classList.contains('speakers-list')) return;

  const rows = [...block.children];
  const list = document.createElement('ul');
  list.className = 'speakers-list';

  rows.forEach((row) => {
    const cells = [...row.children];
    const media = row.querySelector('picture, img');
    if (!media && !cells.some((cell) => cell.textContent.trim())) return;

    const imageCell = media && cells.find((cell) => cell.contains(media));
    const card = document.createElement('li');
    card.className = 'speakers-card';

    if (media) {
      const image = document.createElement('div');
      image.className = 'speakers-image';
      image.append(media);
      card.append(image);
    }

    const content = document.createElement('div');
    content.className = 'speakers-content';

    cells.forEach((cell) => {
      if (
        cell === imageCell
        && !cell.textContent.trim()
        && !cell.querySelector('a, picture, img, video, iframe, svg')
      ) return;
      content.append(cell);
    });

    if (content.hasChildNodes()) card.append(content);
    list.append(card);
  });

  block.replaceChildren(list);
}
