# news-listing

Custom block that lists news items fetched at runtime from a spreadsheet JSON endpoint, styled after the merkle.com press releases grid.

## Authoring (Document Authoring)

Single block table, one row, one cell: the API endpoint as a link or plain URL.

| news-listing |
|---|
| https://main--trb-da--tusharb-dgs.aem.live/news-api.json |

- Empty cell: falls back to `news-api.json` on this site.
- Endpoints on this site's own hosts (`.aem.page`, `.aem.live`, localhost) are fetched from the current site.

## Data

Columns: `Date` (yyyy-mm-dd or spreadsheet date), `Title`, `Introduction`, optional `Link`. Items are shown newest first. "Read more" opens `Link` when present, otherwise reveals the introduction in place.

## Supported variations

No variations.
