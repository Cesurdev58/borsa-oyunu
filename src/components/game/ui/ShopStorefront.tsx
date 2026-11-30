/**
 * Dükkân vitrini: türüne özel dükkân sahnesi (`ShopScene`), ürünler gerçek stok oranına göre görünür.
 * Adı sahnenin üstünde yazar. Üstünde Açık/Kapalı rozeti, dokunulabilir yıldız rozeti ve bugünkü canlı kâr hapı durur.
 */
import React from 'react';
import { Star } from 'lucide-react';
import type { ShopType } from '../../../models/trade';
import { getShopStarTier } from '../../../engine/ShopRatingEngine';
import { ShopScene } from './ShopScene';

interface StorefrontPalette {
  awningA: string;
  awningB: string;
  frame: string;
  wall: string;
  goods: string[];
}

export const STOREFRONT_PALETTES: Record<ShopType, StorefrontPalette> = {
  BUFE: { awningA: '#dc2626', awningB: '#fbbf24', frame: '#7c2d12', wall: '#fde68a', goods: ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'] },
  MANAV: { awningA: '#15803d', awningB: '#f8fafc', frame: '#14532d', wall: '#dcfce7', goods: ['#ef4444', '#f97316', '#84cc16', '#facc15'] },
  KAFE: { awningA: '#78350f', awningB: '#f5e6d3', frame: '#451a03', wall: '#fef3c7', goods: ['#92400e', '#d97706', '#fde68a', '#a16207'] },
  GIYIM_MAGAZASI: { awningA: '#7e22ce', awningB: '#f3e8ff', frame: '#4c1d95', wall: '#faf5ff', goods: ['#a855f7', '#ec4899', '#6366f1', '#f472b6'] },
  ELEKTRONIK_MAGAZASI: { awningA: '#1d4ed8', awningB: '#dbeafe', frame: '#1e3a8a', wall: '#eff6ff', goods: ['#0f172a', '#334155', '#38bdf8', '#64748b'] },
  MOBILYA_MAGAZASI: { awningA: '#a16207', awningB: '#fef3c7', frame: '#713f12', wall: '#fefce8', goods: ['#b45309', '#92400e', '#d6d3d1', '#78716c'] },
  MARKET: { awningA: '#0d9488', awningB: '#ccfbf1', frame: '#134e4a', wall: '#f0fdfa', goods: ['#ef4444', '#22c55e', '#f59e0b', '#3b82f6'] },
  OTOMOBIL_GALERISI: { awningA: '#1e293b', awningB: '#cbd5e1', frame: '#0f172a', wall: '#f1f5f9', goods: ['#dc2626', '#2563eb', '#e2e8f0', '#111827'] },
};

export interface ShopStorefrontProps {
  shopType: ShopType;
  name: string;
  typeLabel?: string;
  level: number;
  /** Raf doluluğu 0–1 (gerçek stok / kapasite) */
  fillRatio: number;
  open: boolean;
  openLabel: string;
  stars: number;
  /** Bugünkü canlı kâr (yoksa hap çizilmez) */
  liveProfit?: number;
  formatCurrency: (v: number) => string;
  onOpenRating?: () => void;
}

export const ShopStorefront: React.FC<ShopStorefrontProps> = ({
  shopType,
  name,
  typeLabel,
  level,
  fillRatio,
  open,
  openLabel,
  stars,
  liveProfit,
  formatCurrency,
  onOpenRating,
}) => {
  const p = STOREFRONT_PALETTES[shopType] ?? STOREFRONT_PALETTES.BUFE;
  const ratio = Math.max(0, Math.min(1, Number.isFinite(fillRatio) ? fillRatio : 0));
  const tier = getShopStarTier(stars);

  return (
    <div data-testid="shop-storefront" data-fill={ratio.toFixed(2)}>
      <div className="px-1 pb-2 g-display font-extrabold text-[17px] leading-tight text-[var(--g-ink)] truncate">{name}</div>
      <div className="relative overflow-hidden rounded-3xl">
      <ShopScene
        shopType={shopType}
        fillRatio={ratio}
        open={open}
        goods={p.goods}
        label={`${name} (${typeLabel ?? shopType}), raflar %${Math.round(ratio * 100)} dolu`}
      />

      {/* Sol üst: Açık / Kapalı */}
      <span
        data-testid="active-shop-hours"
        className={`absolute left-2.5 top-2.5 max-w-[62%] truncate g-pill shadow ${open ? 'bg-[var(--g-green)] text-white' : 'bg-black/55 text-white/85'}`}
      >
        <span className={`w-2 h-2 rounded-full ${open ? 'bg-[var(--g-surface)]' : 'bg-white/50'}`} />
        {openLabel}
      </span>

      {/* Sağ üst: yıldız rozeti (karne penceresini açar) */}
      <button
        type="button"
        data-testid="shop-star-badge"
        onClick={onOpenRating}
        aria-label={`Dükkân yıldızı ${stars.toFixed(1)}, ${tier.labelTR}. Karneyi aç`}
        className="absolute right-2.5 top-2.5 g-pill min-h-[36px] bg-[var(--g-gold)] text-[#3a2600] shadow-[0_3px_0_var(--g-gold-dark)] active:translate-y-[2px]"
      >
        <Star className="w-4 h-4 fill-current" />
        <span className="tabular-nums">{stars.toFixed(1)}</span>
        <span className="sr-only">· {tier.labelTR}</span>
      </button>

      {/* Alt: seviye + canlı kâr */}
      <div className="absolute inset-x-2.5 bottom-2.5 flex items-end justify-between gap-2">
        <span
          data-testid="shop-level-badge"
          className="g-pill bg-white/90 text-[var(--g-navy-900)] shadow"
          title={typeLabel}
        >
          Seviye {level}/5
        </span>
        {liveProfit !== undefined && (
          <span
            data-testid="shop-live-profit"
            className={`g-pill g-display text-[15px] shadow ${liveProfit >= 0 ? 'bg-[var(--g-green)] text-white' : 'bg-[var(--g-red)] text-white'}`}
          >
            {liveProfit >= 0 ? '+' : ''}
            {formatCurrency(liveProfit)}
            <span className="font-bold text-[12px] opacity-85">bugün</span>
          </span>
        )}
      </div>
      </div>
    </div>
  );
};
