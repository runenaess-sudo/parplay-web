'use client';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ImgHTMLAttributes,
  type VideoHTMLAttributes,
} from 'react';
import { supabaseBrowser } from '@/lib/supabase-browser';
import { playtvObject, resolvePlayTVMedia } from '@/lib/playtv-media';
function useMedia(source: string | undefined) {
  const [resolved, setResolved] = useState({ source, url: source });
  const version = useRef(0);
  const forced = useRef(false);
  const refresh = useCallback(
    async (force = false) => {
      const base = process.env.NEXT_PUBLIC_SUPABASE_URL!;
      if (!source || !playtvObject(source, base) || (force && forced.current))
        return;
      if (force) forced.current = true;
      const current = ++version.current;
      try {
        const { data } = await supabaseBrowser.auth.getSession();
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
        const url = await resolvePlayTVMedia(
          source,
          base,
          key,
          data.session?.access_token ?? key,
          force,
        );
        if (current === version.current) setResolved({ source, url });
      } catch {
        /* Retain the current source during an auth/network interruption. */
      }
    },
    [source],
  );
  useEffect(() => {
    forced.current = false;
    let active = true;
    void Promise.resolve().then(() => { if (active) return refresh(); });
    const counter = version;
    return () => {
      active = false;
      ++counter.current;
    };
  }, [refresh]);
  return {
    url: resolved.source === source ? resolved.url : source,
    refresh: () => refresh(true),
  };
}
export function PlayTVImage(props: ImgHTMLAttributes<HTMLImageElement>) {
  const { url, refresh } = useMedia(
    typeof props.src === 'string' ? props.src : undefined,
  );
  // Existing Storage images have arbitrary legacy dimensions; preserve their layout.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      src={url || undefined}
      alt={props.alt ?? ''}
      onError={(event) => {
        void refresh();
        props.onError?.(event);
      }}
    />
  );
}
export function PlayTVVideo(props: VideoHTMLAttributes<HTMLVideoElement>) {
  const { url, refresh } = useMedia(
    typeof props.src === 'string' ? props.src : undefined,
  );
  const poster = useMedia(props.poster);
  return (
    <video
      {...props}
      src={typeof props.src === 'string' ? url || undefined : props.src}
      poster={poster.url || undefined}
      onError={(event) => {
        void refresh();
        props.onError?.(event);
      }}
    />
  );
}
