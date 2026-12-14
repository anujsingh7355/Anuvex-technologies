import {
  Code2,
  FileText,
  FileUser,
  Globe,
  GraduationCap,
  Layers,
  Palette,
  Presentation,
  ShieldCheck,
  ShoppingCart,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Globe,
  ShoppingCart,
  Palette,
  Zap,
  Layers,
  ShieldCheck,
  GraduationCap,
  FileText,
  Presentation,
  FileUser,
  Code2,
} as const;

export type ServiceIconName = keyof typeof ICON_MAP;

export function ServiceIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: string;
  className?: string;
}) {
  const IconComponent =
    ICON_MAP[name as ServiceIconName] || Code2;
  return <IconComponent className={className} aria-hidden="true" />;
}
