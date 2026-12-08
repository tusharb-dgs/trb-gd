import { readBlockConfig, toCamelCase, toClassName } from '../../scripts/aem.js';

/**
 * Section Metadata: applies the table's settings to its parent section and removes itself.
 * - Style: comma-separated values become section classes (e.g. "dark, center" -> .dark.center)
 * - Any other key becomes a data attribute on the section (e.g. "Id" -> data-id)
 * @param {Element} block The section-metadata block element
 */
export default function decorate(block) {
  const section = block.closest('.section');
  if (!section) return;
  const meta = readBlockConfig(block);
  Object.entries(meta).forEach(([key, value]) => {
    if (key === 'style') {
      String(value)
        .split(',')
        .map((style) => toClassName(style.trim()))
        .filter(Boolean)
        .forEach((style) => section.classList.add(style));
    } else if (value) {
      section.dataset[toCamelCase(key)] = value;
    }
  });
  section.classList.remove('section-metadata-container');
  const wrapper = block.closest('.section-metadata-wrapper');
  (wrapper || block).remove();
}
