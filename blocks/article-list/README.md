# Article List

## Purpose

Reads a query index and displays cards for the direct child pages of a configured parent path. Each card can show an image, title, published date, author, and template. Descriptions are not displayed.

## Content contract

Configure the parent path in a `parent` row. For `/articles`, the block fetches `/articles/query-index.json`. The index must provide `path`; it can also provide `title`, `image`, `datePublished`, `author`, and `template`.

```text
| article-list |
|--------------|
| parent | /articles |
```

Only direct children of the configured path are listed. For example, `/articles/article-1` is included for `/articles`, while `/articles/category/article-1` is not.

## Variants

None.

## Screenshots
![alt text](image-2.png)
![alt text](image-1.png)
![alt text](image.png)