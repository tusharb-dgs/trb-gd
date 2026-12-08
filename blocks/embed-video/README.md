# Embed Video

## Purpose

Shows a video thumbnail with a play button. Activating the button starts YouTube playback in an iframe or plays a direct video file in the browser's native player.

## Content contract

Use one content row with a thumbnail image in one cell and a video URL in another. The image's alt text should describe the thumbnail.

```text
| embed-video (youtube) |
|-----------------------|
| [YouTube thumbnail] | [Watch the video](https://www.youtube.com/watch?v=VIDEO_ID) |
```

The `youtube` variation accepts YouTube URLs. The base `embed-video` block also supports direct `.mp4`, `.webm`, and `.ogg` URLs; include an authored thumbnail for these files.

Standalone YouTube or supported video-file links in their own paragraph are also converted to embed-video blocks automatically. YouTube thumbnails are generated automatically when no authored thumbnail is present.

## Variants

- `youtube`: restricts the block to YouTube video URLs.
- Base `embed-video`: supports YouTube URLs and direct video files.

## Screenshots

<!-- Add screenshots here. -->
![alt text](image.png)
![alt text](image-1.png)