# Your Project's Title...
Your project's description...

## Environments
- Preview: https://main--trb-gd--tusharb-dgs.aem.page/
- Live: https://main--trb-gd--tusharb-dgs.aem.live/

## Documentation

Before using the aem-boilerplate, we recommend you to go through the documentation on https://www.aem.live/docs/ and more specifically:
1. [Developer Tutorial](https://www.aem.live/developer/tutorial)
2. [The Anatomy of a Project](https://www.aem.live/developer/anatomy-of-a-project)
3. [Web Performance](https://www.aem.live/developer/keeping-it-100)
4. [Markup, Sections, Blocks, and Auto Blocking](https://www.aem.live/developer/markup-sections-blocks)

## Installation

```sh
npm i
```

## Linting

```sh
npm run lint
```

## Local development

1. Create a new repository based on the `aem-boilerplate` template
1. Add the [AEM Code Sync GitHub App](https://github.com/apps/aem-code-sync) to the repository
1. Install the [AEM CLI](https://github.com/adobe/helix-cli): `npm install -g @adobe/aem-cli`
1. Start AEM Proxy: `aem up` (opens your browser at `http://localhost:3000`)
1. Open the `trb-da` directory in your favorite IDE and start coding :)

## Video embed authoring

Create an `embed-video (youtube)` block table with one content row. Put the thumbnail image in the first cell and link the YouTube URL in the second cell:

```text
| embed-video (youtube) |
|----------------------------------------------|
| ![Product demo preview](https://example.com/product-demo.jpg) | [Product demo](https://www.youtube.com/watch?v=VIDEO_ID) |
```

For a direct video file, use the base `embed-video` block with an `.mp4`, `.webm`, or `.ogg` URL:

```text
| embed-video |
|----------------------------------------------|
| ![Product demo preview](https://example.com/product-demo.jpg) | [Product demo](https://example.com/product-demo.mp4) |
```

## Article list authoring

Set the `parent` configuration row to the path whose direct child pages should be listed. The block reads the query index at `{parent}/query-index.json`, filters by each entry's `path`, and displays its `title`, `image`, `datePublished`, `author`, and `template` when available:

```text
| article-list |
|---------------|
| parent | /articles |
```
