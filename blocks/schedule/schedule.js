const HEADER_KEYS = new Map([
  ['time', 'time'],
  ['session', 'session'],
  ['speaker', 'speakers'],
  ['speakers', 'speakers'],
  ['track', 'location'],
  ['room', 'location'],
  ['track/room', 'location'],
]);

const REQUIRED_COLUMNS = ['time', 'session', 'speakers'];

function normalizeHeader(value) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ').replace(/\s*\/\s*/g, '/');
}

function reportError(block, message) {
  // eslint-disable-next-line no-console
  console.error('Schedule block could not be decorated:', message);
  const notice = document.createElement('p');
  notice.className = 'schedule-error';
  notice.setAttribute('role', 'alert');
  notice.textContent = message;
  block.prepend(notice);
}

function getHeaderColumns(headerRow) {
  const columns = [...headerRow.children].map((cell, index) => {
    const label = cell.textContent.trim();
    return {
      cell,
      index,
      key: HEADER_KEYS.get(normalizeHeader(label)),
      label,
    };
  });

  if (
    columns.length < REQUIRED_COLUMNS.length
    || columns.length > REQUIRED_COLUMNS.length + 1
    || columns.some((column) => !column.key || !column.label)
    || new Set(columns.map((column) => column.key)).size !== columns.length
    || REQUIRED_COLUMNS.some((key) => !columns.some((column) => column.key === key))
  ) {
    return null;
  }

  return columns;
}

function validateRows(rows, columns) {
  const issues = [];
  const contentRows = rows.filter((row) => (
    [...row.children].some((cell) => cell.textContent.trim())
  ));
  const locationIsLastColumn = columns[columns.length - 1].key === 'location';

  contentRows.forEach((row, index) => {
    const cells = [...row.children];
    const missingOptionalLocation = locationIsLastColumn
      && columns.length === REQUIRED_COLUMNS.length + 1
      && cells.length === columns.length - 1;

    if (cells.length !== columns.length && !missingOptionalLocation) {
      issues.push(`Session row ${index + 1} needs one cell for each column.`);
      return;
    }

    const cellFor = (key) => {
      const column = columns.find((item) => item.key === key);
      return column && cells[column.index];
    };
    const time = cellFor('time');
    const session = cellFor('session');
    const speakers = cellFor('speakers');

    if (!time?.textContent.trim()) issues.push(`Session row ${index + 1} needs a time.`);
    if (!session?.querySelector('h2, h3, h4, h5, h6')) {
      issues.push(`Session row ${index + 1} needs a heading for its title.`);
    }
    if (!speakers?.textContent.trim()) issues.push(`Session row ${index + 1} needs at least one speaker.`);
  });

  if (!contentRows.length) issues.push('Add at least one session row.');
  return { contentRows, issues };
}

function createTable(block, columns, rows) {
  const blockIndex = [...document.querySelectorAll('.schedule')].indexOf(block);
  const idPrefix = `schedule-${blockIndex + 1}`;
  const wrapper = document.createElement('div');
  wrapper.className = 'schedule-table-wrapper';

  const table = document.createElement('table');
  table.className = 'schedule-table';
  table.id = `${idPrefix}-table`;

  const caption = document.createElement('caption');
  caption.className = 'schedule-caption';
  caption.textContent = 'Conference schedule';
  table.append(caption);

  const head = document.createElement('thead');
  const header = document.createElement('tr');
  header.className = 'schedule-table-header';
  columns.forEach((column) => {
    const cell = document.createElement('th');
    cell.id = `${idPrefix}-header-${column.index + 1}`;
    cell.scope = 'col';
    cell.dataset.field = column.key;
    cell.append(...column.cell.childNodes);
    header.append(cell);
  });
  head.append(header);
  table.append(head);

  const body = document.createElement('tbody');
  rows.forEach((row) => {
    const cells = [...row.children];
    const tableRow = document.createElement('tr');
    tableRow.className = 'schedule-table-row';

    columns.forEach((column) => {
      const cell = document.createElement('td');
      cell.dataset.field = column.key;
      cell.dataset.label = column.label;
      cell.setAttribute('headers', `${idPrefix}-header-${column.index + 1}`);

      const sourceCell = cells[column.index];
      if (sourceCell) {
        cell.append(...sourceCell.childNodes);
      } else {
        cell.dataset.empty = 'true';
      }

      tableRow.append(cell);
    });

    body.append(tableRow);
  });
  table.append(body);
  wrapper.append(table);
  block.replaceChildren(wrapper);
}

export default function decorate(block) {
  if (block.firstElementChild?.classList.contains('schedule-table-wrapper')) return;
  block.querySelector(':scope > .schedule-error')?.remove();

  const rows = [...block.children];
  const headerRow = rows.shift();
  const columns = headerRow && getHeaderColumns(headerRow);
  if (!columns) {
    reportError(block, 'Add a header row with Time, Session, and Speakers columns. Track / Room is optional.');
    return;
  }

  const { contentRows, issues } = validateRows(rows, columns);
  if (issues.length) {
    reportError(block, issues.join(' '));
    return;
  }

  createTable(block, columns, contentRows);
}
