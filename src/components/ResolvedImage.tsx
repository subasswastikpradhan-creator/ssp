import { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { fetchUploadedFile } from '../lib/portfolioService';

interface ResolvedImageProps {
  src?: string;
  fileId?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
}

function normalizeAssetUrl(url?: string): string {
  if (!url) return '';
  if (/^(data:|blob:|https?:\/\/)/i.test(url)) return url;
  const base = import.meta.env.BASE_URL || '/';
  if (url.startsWith(base)) return url;
  if (url.startsWith('/')) {
    return `${base.replace(/\/$/, '')}${url}`;
  }
  return url;
}

export function ResolvedImage({
  src,
  fileId,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
}: ResolvedImageProps) {
  const [resolvedUrl, setResolvedUrl] = useState<string>(() => normalizeAssetUrl(src));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    const fallbackSrc = normalizeAssetUrl(src);

    if (fileId) {
      fetchUploadedFile(fileId)
        .then((record) => {
          if (!active) return;
          if (record?.dataUrl) {
            setResolvedUrl(record.dataUrl);
          } else {
            setResolvedUrl(fallbackSrc);
          }
        })
        .catch(() => {
          if (active) setResolvedUrl(fallbackSrc);
        });
    } else {
      setResolvedUrl(fallbackSrc);
    }

    return () => {
      active = false;
    };
  }, [src, fileId]);

  if (!resolvedUrl || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0c1733] via-[#091227] to-[#050914] p-6 text-center ${className}`}
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-sky-400/20 bg-sky-500/10 text-sky-300">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        {fallbackTitle && (
          <p className="font-display text-sm font-medium text-slate-200">{fallbackTitle}</p>
        )}
        {fallbackSubtitle && (
          <p className="mt-1 text-xs text-slate-400">{fallbackSubtitle}</p>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
