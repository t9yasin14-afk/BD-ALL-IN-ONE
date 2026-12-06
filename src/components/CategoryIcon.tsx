import {
  Briefcase,
  Building2,
  Globe,
  GraduationCap,
  HeartPulse,
  IdCard,
  Landmark,
  MapPin,
  Newspaper,
  Scale,
  ShoppingBag,
  TrainFront,
  Wifi,
  Zap,
} from 'lucide-react';

const ICON_MAP: Record<string, typeof Globe> = {
  Landmark,
  IdCard,
  GraduationCap,
  Briefcase,
  Building2,
  HeartPulse,
  TrainFront,
  Zap,
  Scale,
  ShoppingBag,
  Wifi,
  Newspaper,
  MapPin,
  Globe,
};

export function CategoryIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] || Globe;
  return <Icon className={className} aria-hidden="true" />;
}
