# Feature Cards

## Purpose

Displays linked feature cards with images, category/title content, and optional calls to action. The case-study variation turns the cards into a horizontally scrolling carousel.

## Content contract

Each card is a content row. Include an image with alt text, a category, a title, and an optional linked call to action. The first authored link makes the whole card clickable.

```text
| feature-cards |
|---------------|
| [Card image] | Category | Card title | [Read more](https://example.com/article) |
| [Card image] | Category | Another title | [Learn more](https://example.com/another) |
```

## Variants

- Default (collections): lays cards out in a grid, with the first card featured.
- `casestudy`: use `feature-cards (casestudy)`. An optional first row without an image or link becomes the carousel heading; following rows are cards. The variation adds a dark section background and previous/next controls.

## Screenshots

<!-- Add screenshots here. -->
![alt text](image.png)
![alt text](image-1.png)