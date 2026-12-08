# Schedule

## Purpose

Displays a conference agenda as a chronological schedule for one day.

## Content contract

Create one schedule block for each conference day and put a date or day heading immediately before it. The first row inside the block names the columns. Add one session per following row.

```text
| schedule |
|----------|
| Time | Session | Speakers | Track / Room |
| 9:00-9:45 AM | Opening Keynote (heading) | Alex Morgan, Jordan Lee | Main Hall |
| 10:00-10:45 AM | Designing for Scale (heading) | Sam Patel | Room 204 |
```

Use the column labels `Time`, `Session`, and `Speakers`; `Track / Room` is optional. Session titles must be headings. Enter time ranges as display text, list multiple speaker names separated by commas, and enter the track or room as one label. Keep each session's cells in the same order as the header row. If a location cell is omitted, it must be the last column; otherwise leave a blank cell so values stay aligned.

Rows are displayed in authoring order, so enter them chronologically. The first version assumes one session at a time; don't repeat a time for parallel sessions. Time text is not parsed or converted. The block is for speaker-led sessions; don't add break or meal rows.

## Variants

None.
