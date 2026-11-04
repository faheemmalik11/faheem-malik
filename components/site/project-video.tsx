import type { VideoMedia } from "@/sanity/lib/types";

/**
 * Turns a pasted YouTube or Vimeo link into its player URL. Anything else returns null
 * so an unrecognised address is treated as no video rather than embedded blindly.
 */
function videoEmbedUrl(raw: string | undefined): string | null {
  if (!raw) return null;

  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  const id = /^[\w-]+$/;

  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const fromPath = url.pathname.match(
      /^\/(?:embed|shorts|live)\/([\w-]+)/,
    )?.[1];
    const videoId = url.searchParams.get("v") ?? fromPath;
    return videoId && id.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  }
  if (host === "youtu.be") {
    const videoId = url.pathname.slice(1);
    return id.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const videoId = url.pathname.match(/(\d+)/)?.[1];
    return videoId ? `https://player.vimeo.com/video/${videoId}` : null;
  }

  return null;
}

export type VideoSource = { kind: "embed" | "file"; src: string };

/** Where the video can actually be played from, or null when it is effectively absent. */
export function resolveVideoSource(
  video: VideoMedia | undefined,
): VideoSource | null {
  if (video?.videoType === "embed") {
    const src = videoEmbedUrl(video.embedUrl);
    return src ? { kind: "embed", src } : null;
  }
  if (video?.videoType === "file" && video.fileUrl)
    return { kind: "file", src: video.fileUrl };
  return null;
}

/** The 16:9 player on its own, with no caption, for pages that compose their own around it. */
export function VideoFrame({
  source,
  label,
  posterUrl,
  autoplay = false,
}: {
  source: VideoSource;
  label: string;
  posterUrl?: string | null;
  autoplay?: boolean;
}) {
  return (
    <div className="relative isolate">
      <div aria-hidden className="dot-field dot-field-radial -inset-12 -z-10" />
      <div className="player relative aspect-[16/9] overflow-hidden rounded-md border border-line-strong bg-ink">
        {source.kind === "embed" ? (
          <iframe
            src={autoplay ? `${source.src}?autoplay=1` : source.src}
            title={label}
            loading="lazy"
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        ) : (
          <video
            controls
            autoPlay={autoplay}
            preload="metadata"
            poster={posterUrl ?? undefined}
            aria-label={label}
            className="absolute inset-0 size-full object-contain"
          >
            <source src={source.src} />
          </video>
        )}
      </div>
    </div>
  );
}

/**
 * A project's video: an uploaded file in the native player, or a YouTube/Vimeo embed.
 * Nothing autoplays, so motion only starts when the visitor chooses it.
 */
export function ProjectVideo({
  source,
  caption,
  projectTitle,
  posterUrl,
}: {
  source: VideoSource;
  caption?: string;
  projectTitle: string;
  posterUrl?: string | null;
}) {
  const label = caption ?? `${projectTitle} video`;

  return (
    <figure>
      <VideoFrame source={source} label={label} posterUrl={posterUrl} />
      {caption ? (
        <figcaption className="meta mt-3">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
