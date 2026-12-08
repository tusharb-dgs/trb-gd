# Hero Carousel

## Purpose

Displays a full-width image carousel with overlaid slide content, up to two calls to action per slide, and manual slide selectors. Transitions respect the user's reduced-motion preference.

## Content contract

Each content row represents one slide. Include an image with useful alt text, a heading, optional supporting text, and up to two linked calls to action.

```text
| hero-carousel |
|---------------|
| [Slide image] | Slide heading | Supporting text | [Primary CTA](https://example.com/primary) | [Secondary CTA](https://example.com/secondary) |
| [Slide image] | Another heading | Supporting text | [Learn more](https://example.com/more) |
```

## Variants

The block has no block-level variants. Apply section variants to the section containing it:

- `dark` gives the section a dark background with light text.
- `center` centers the slide content and navigation.

## Screenshots

![alt text](image.png)