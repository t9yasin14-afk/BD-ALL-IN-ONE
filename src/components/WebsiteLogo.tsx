import { useEffect, useState } from 'react';
import { getTextLogoLabel } from '../utils/directory';

interface WebsiteLogoProps {
  logoUrl?: string | null;
  name: string;
  domain?: string;
  size?: 'md' | 'lg';
}

export function WebsiteLogo({ logoUrl, name, domain, size = 'md' }: WebsiteLogoProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [logoUrl]);

  const sizeClass = size === 'lg' ? 'w-16 h-16 rounded-xl' : 'w-12 h-12 rounded-lg';
  const textLabel = getTextLogoLabel(name, domain);

  return (
    <div
      className={`${sizeClass} bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden`}
    >
      {logoUrl && !imgError ? (
        <img
          src={logoUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-contain p-1.5"
        />
      ) : (
        <span className="font-display font-bold text-[10px] leading-tight text-center text-[#006A4E] px-1 break-words line-clamp-2">
          {textLabel}
        </span>
      )}
    </div>
  );
}
