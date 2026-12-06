import { useApp } from '../context/AppContext';

export const OFFICIAL_LOGO_URL = '/assets/aistudio/Untitled-2_c5a4fae3.jpg';

interface OfficialLogoProps {
  className?: string;
  alt?: string;
}

export function OfficialLogo({
  className = 'h-10 w-auto',
  alt = 'BD ALL IN ONE',
}: OfficialLogoProps) {
  const { settings } = useApp();
  const src = settings?.logo_url || OFFICIAL_LOGO_URL;

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`object-contain select-none ${className}`}
    />
  );
}
