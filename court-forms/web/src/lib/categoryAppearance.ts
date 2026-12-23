import {
  FileText,
  FolderOpen,
  Gavel,
  Heart,
  Home,
  Landmark,
  MapPin,
  Scale,
  ScrollText,
  Shield,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export type CategoryIconKey =
  | 'folder'
  | 'gavel'
  | 'scale'
  | 'landmark'
  | 'file-text'
  | 'scroll-text'
  | 'users'
  | 'heart'
  | 'map-pin'
  | 'home'
  | 'zap'
  | 'shield';

export type CategoryColorKey =
  | 'blue'
  | 'orange'
  | 'sky'
  | 'indigo'
  | 'teal'
  | 'emerald'
  | 'amber'
  | 'slate';

export interface CategoryIconOption {
  key: CategoryIconKey;
  label: string;
  Icon: LucideIcon;
}

export interface CategoryColorOption {
  key: CategoryColorKey;
  label: string;
  swatchHex: string;
  tileBg: string;
  tileBorder: string;
  iconBg: string;
  iconText: string;
  countBg: string;
  countText: string;
}

export const CATEGORY_ICON_OPTIONS: CategoryIconOption[] = [
  { key: 'folder', label: 'Open Folder', Icon: FolderOpen },
  { key: 'gavel', label: 'Court', Icon: Gavel },
  { key: 'scale', label: 'Legal', Icon: Scale },
  { key: 'landmark', label: 'Panchayat', Icon: Landmark },
  { key: 'file-text', label: 'Document', Icon: FileText },
  { key: 'scroll-text', label: 'Deed', Icon: ScrollText },
  { key: 'users', label: 'Citizen', Icon: Users },
  { key: 'heart', label: 'Marriage', Icon: Heart },
  { key: 'map-pin', label: 'Land', Icon: MapPin },
  { key: 'home', label: 'Property', Icon: Home },
  { key: 'zap', label: 'Electric', Icon: Zap },
  { key: 'shield', label: 'RTI', Icon: Shield },
];

export const CATEGORY_COLOR_OPTIONS: CategoryColorOption[] = [
  {
    key: 'blue',
    label: 'Royal Blue',
    swatchHex: '#0f4ba1',
    tileBg: 'bg-white',
    tileBorder: 'border-blue-100 hover:border-blue-300',
    iconBg: 'bg-blue-50',
    iconText: 'text-[#0f4ba1]',
    countBg: 'bg-blue-50',
    countText: 'text-[#0f4ba1]',
  },
  {
    key: 'orange',
    label: 'Brand Orange',
    swatchHex: '#ea580c',
    tileBg: 'bg-white',
    tileBorder: 'border-orange-100 hover:border-orange-300',
    iconBg: 'bg-orange-50',
    iconText: 'text-[#c2410c]',
    countBg: 'bg-orange-50',
    countText: 'text-[#c2410c]',
  },
  {
    key: 'sky',
    label: 'Sky',
    swatchHex: '#0284c7',
    tileBg: 'bg-white',
    tileBorder: 'border-sky-100 hover:border-sky-300',
    iconBg: 'bg-sky-50',
    iconText: 'text-[#0369a1]',
    countBg: 'bg-sky-50',
    countText: 'text-[#0369a1]',
  },
  {
    key: 'indigo',
    label: 'Indigo',
    swatchHex: '#4f46e5',
    tileBg: 'bg-white',
    tileBorder: 'border-indigo-100 hover:border-indigo-300',
    iconBg: 'bg-indigo-50',
    iconText: 'text-[#4338ca]',
    countBg: 'bg-indigo-50',
    countText: 'text-[#4338ca]',
  },
  {
    key: 'teal',
    label: 'Teal',
    swatchHex: '#0d9488',
    tileBg: 'bg-white',
    tileBorder: 'border-teal-100 hover:border-teal-300',
    iconBg: 'bg-teal-50',
    iconText: 'text-[#0f766e]',
    countBg: 'bg-teal-50',
    countText: 'text-[#0f766e]',
  },
  {
    key: 'emerald',
    label: 'Emerald',
    swatchHex: '#059669',
    tileBg: 'bg-white',
    tileBorder: 'border-emerald-100 hover:border-emerald-300',
    iconBg: 'bg-emerald-50',
    iconText: 'text-[#047857]',
    countBg: 'bg-emerald-50',
    countText: 'text-[#047857]',
  },
  {
    key: 'amber',
    label: 'Amber',
    swatchHex: '#d97706',
    tileBg: 'bg-white',
    tileBorder: 'border-amber-100 hover:border-amber-300',
    iconBg: 'bg-amber-50',
    iconText: 'text-[#b45309]',
    countBg: 'bg-amber-50',
    countText: 'text-[#b45309]',
  },
  {
    key: 'slate',
    label: 'Slate',
    swatchHex: '#475569',
    tileBg: 'bg-white',
    tileBorder: 'border-slate-200 hover:border-slate-300',
    iconBg: 'bg-slate-100',
    iconText: 'text-[#334155]',
    countBg: 'bg-slate-100',
    countText: 'text-[#334155]',
  },
];

const ICON_BY_KEY = new Map<string, LucideIcon>(CATEGORY_ICON_OPTIONS.map((o) => [o.key, o.Icon]));
const COLOR_BY_KEY = new Map<string, CategoryColorOption>(CATEGORY_COLOR_OPTIONS.map((o) => [o.key, o]));

// Map legacy Material icon names stored in older migrations to Lucide icons
const LEGACY_ICON_ALIASES: Record<string, CategoryIconKey> = {
  support_agent: 'users',
  favorite: 'heart',
  landscape: 'map-pin',
  description: 'file-text',
  account_balance: 'landmark',
  inventory_2: 'home',
  verified_user: 'shield',
  badge: 'scroll-text',
  bolt: 'zap',
};

/**
 * Unified open-folder outline icon matching the user's brand-orange folder style.
 * Used across all mobile folder tiles, nested folder views, desktop tree, and admin explorer.
 */
export function resolveCategoryIcon(_iconName?: string | null): LucideIcon {
  return FolderOpen;
}

export function normalizeCategoryIconKey(iconName?: string | null): CategoryIconKey {
  const raw = (iconName ?? '').trim().toLowerCase();
  if (ICON_BY_KEY.has(raw)) return raw as CategoryIconKey;
  return LEGACY_ICON_ALIASES[raw] ?? 'folder';
}

export function resolveCategoryColor(colorKey?: string | null): CategoryColorOption {
  const raw = (colorKey ?? '').trim().toLowerCase();
  if (!raw) return CATEGORY_COLOR_OPTIONS[1]; // Brand Orange default
  return COLOR_BY_KEY.get(raw) ?? CATEGORY_COLOR_OPTIONS[1];
}

export const FOLDER_TILE_ORANGE_STYLE = {
  tileBg: 'bg-white',
  tileBorder: 'border-orange-200/80 hover:border-brand-orange',
  iconBg: 'bg-orange-50',
  iconText: 'text-[#ea580c]',
  countBg: 'bg-orange-50',
  countText: 'text-[#c2410c]',
} as const;
