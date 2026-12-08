export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  const slides = document.createElement('ul');
  slides.className = 'hero-carousel-slides';

  rows.forEach((row, index) => {
    const slide = document.createElement('li');
    slide.className = 'hero-carousel-slide';
    slide.setAttribute('aria-hidden', index === 0 ? 'false' : 'true');
    slide.toggleAttribute('inert', index !== 0);

    const picture = row.querySelector('picture');
    const imageCell = picture && [...row.children].find((cell) => cell.contains(picture));
    const content = document.createElement('div');
    content.className = 'hero-carousel-content';

    if (picture) {
      picture.remove();
      slide.append(picture);
    }

    [...row.children].forEach((cell) => {
      if (cell === imageCell && !cell.textContent.trim() && !cell.children.length) return;
      content.append(...cell.childNodes);
    });

    [...content.querySelectorAll('a[href]')].slice(0, 2).forEach((cta, ctaIndex) => {
      cta.classList.add('button', ctaIndex === 0 ? 'primary' : 'secondary');
      const wrapper = cta.closest('p');
      if (wrapper) {
        wrapper.classList.add('button-wrapper');
      } else {
        const buttonWrapper = document.createElement('p');
        buttonWrapper.className = 'button-wrapper';
        cta.before(buttonWrapper);
        buttonWrapper.append(cta);
      }
    });

    slide.append(content);
    slides.append(slide);
  });

  const navigation = document.createElement('div');
  navigation.className = 'hero-carousel-navigation';
  navigation.setAttribute('role', 'group');
  navigation.setAttribute('aria-label', 'Choose a slide');

  const buttons = rows.map((row, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Show slide ${index + 1}`);
    button.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
    navigation.append(button);
    return button;
  });

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      [...slides.children].forEach((slide, slideIndex) => {
        const active = slideIndex === index;
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        slide.toggleAttribute('inert', !active);
        buttons[slideIndex].setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });
  });

  block.replaceChildren(slides, navigation);
}
