function getVideoDetails(href) {
  let url;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();
  const youtubeHost = host === 'youtu.be'
    || host === 'youtube.com'
    || host.endsWith('.youtube.com')
    || host === 'youtube-nocookie.com'
    || host.endsWith('.youtube-nocookie.com');

  if (youtubeHost) {
    const videoId = host === 'youtu.be'
      ? url.pathname.split('/').filter(Boolean)[0]
      : url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
    if (videoId) return { type: 'youtube', id: videoId };
  }

  if (/\.(mp4|webm|ogg)$/i.test(url.pathname)) {
    return { type: 'file', src: url.href };
  }

  return null;
}

export default function decorate(block) {
  const links = [...block.querySelectorAll('a[href]')];
  const link = links.find((candidate) => getVideoDetails(candidate.href));
  const videoHref = link?.href || [...block.querySelectorAll('div')]
    .map((cell) => cell.textContent.trim())
    .find((text) => getVideoDetails(text));

  const details = getVideoDetails(videoHref);
  if (!details) return;
  if (block.classList.contains('youtube') && details.type !== 'youtube') return;

  const authoredPreview = block.querySelector('picture, img');
  const previewImage = authoredPreview?.matches('img')
    ? authoredPreview
    : authoredPreview?.querySelector('img');
  const title = link?.getAttribute('title')
    || previewImage?.alt
    || link?.textContent.trim()
    || 'video';
  const preview = document.createElement('button');
  preview.className = 'embed-video-preview';
  preview.type = 'button';
  preview.setAttribute('aria-label', `Play video: ${title}`);

  if (authoredPreview) {
    preview.append(authoredPreview.cloneNode(true));
  } else if (details.type === 'youtube') {
    const thumbnail = document.createElement('img');
    thumbnail.src = `https://i.ytimg.com/vi/${encodeURIComponent(details.id)}/hqdefault.jpg`;
    thumbnail.alt = `Thumbnail for ${title}`;
    preview.append(thumbnail);
  }

  const playIcon = document.createElement('span');
  playIcon.className = 'embed-video-play-icon';
  playIcon.setAttribute('aria-hidden', 'true');
  playIcon.textContent = '\u25b6';
  preview.append(playIcon);

  preview.addEventListener('click', () => {
    if (details.type === 'youtube') {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(details.id)}?autoplay=1&rel=0`;
      iframe.title = title;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      block.replaceChildren(iframe);
      iframe.focus();
    } else {
      const video = document.createElement('video');
      video.src = details.src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      block.replaceChildren(video);
      video.play().catch((error) => {
        // eslint-disable-next-line no-console
        console.error('Video playback failed', error);
      });
    }
  });

  block.replaceChildren(preview);
}
