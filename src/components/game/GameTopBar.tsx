/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCountUp } from './ui/useCountUp';
import React, { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Coins, HelpCircle, Newspaper, Settings, Trophy, Crown } from 'lucide-react';
import { GameSpeedControl } from './GameSpeedControl';
import type { TimeScaleOption } from '../../models/simulation';
import { MarketSession, SimulationStage } from '../../models/simulation';
import { formatHudCurrencyTR } from './ui/questAndHudLogic';
import { formatDateTR, getMarketSessionBadgeMeta } from './gameTypes';

interface GameTopBarProps {
  day: number;
  stage?: SimulationStage;
  dateISO: string;
  formattedTime: string;
  marketSession: MarketSession;
  cash: number;
  netWorth: number;
  unreadNotificationsCount: number;
  /** Servet vergisi bilgisi (yalnızca vergi eşiğine yaklaşınca dolu) */
  wealthTaxNote?: string;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  onSwitchToDeveloperDashboard: () => void;
  formatCurrency: (val: number) => string;
  /** Zenginler listesindeki sıra (engine/RichListEngine.ts) */
  richRank?: number;
  onOpenRichList?: () => void;
  /** Ticari itibar (0–100) ve lüks alışveriş penceresi */
  reputation?: number;
  onOpenLifestyle?: () => void;
  /** Başarımlar ve haftalık hedefler penceresi */
  onOpenAchievements?: () => void;
  /** İlk aşama: yalnızca nakit, net değer ve gün/saat öne çıkar; aşama yıldızı ve ayrıntılar gizlenir */
  simpleMode?: boolean;
  /** Haberler (üst çubuk düğmesi; aşamalı açılışta gizli olabilir) */
  newsVisible?: boolean;
  newsActive?: boolean;
  onOpenNews?: () => void;
  /** "Nasıl oynanır?" rehberi */
  onOpenGuide?: () => void;
  /** Hız kontrolü (1x/2x, duraklat) */
  timeScale?: TimeScaleOption;
  lastRunningScale?: TimeScaleOption;
  speedDisabled?: boolean;
  onSetTimeScale?: (scale: TimeScaleOption) => void;
}

export const GameTopBar: React.FC<GameTopBarProps> = React.memo(
  ({
    day,
    stage = 1,
    dateISO,
    formattedTime,
    marketSession,
    cash,
    netWorth,
    unreadNotificationsCount,
    wealthTaxNote,
    onOpenNotifications,
    onOpenSettings,
    richRank,
    onOpenRichList,
    reputation,
    onOpenLifestyle,
    onOpenAchievements,
    simpleMode = false,
    newsVisible = false,
    newsActive = false,
    onOpenNews,
    onOpenGuide,
    timeScale,
    lastRunningScale = 1,
    speedDisabled = false,
    onSetTimeScale,
  }) => {
    const sessionMeta = getMarketSessionBadgeMeta(marketSession);
    const prevCashRef = useRef(cash);
    const prevNetWorthRef = useRef(netWorth);
    const [cashDeltaDirection, setCashDeltaDirection] = useState<
      'up' | 'down' | null
    >(null);
    const [netWorthDeltaDirection, setNetWorthDeltaDirection] = useState<
      'up' | 'down' | null
    >(null);

    const [floatDelta, setFloatDelta] = useState<{ id: number; amount: number } | null>(null);

    useEffect(() => {
      const diff = cash - prevCashRef.current;
      if (Math.abs(diff) >= 1) {
        setCashDeltaDirection(diff > 0 ? 'up' : 'down');
        prevCashRef.current = cash;
        // Çok küçük hareketlerde (günlük faiz kırıntıları gibi) yazı çıkarma
        if (Math.abs(diff) >= 100) {
          setFloatDelta({ id: Date.now(), amount: diff });
        }
        const t = window.setTimeout(() => setCashDeltaDirection(null), 650);
        const t2 = window.setTimeout(() => setFloatDelta(null), 1400);
        return () => {
          window.clearTimeout(t);
          window.clearTimeout(t2);
        };
      }
    }, [cash]);

    useEffect(() => {
      if (Math.abs(netWorth - prevNetWorthRef.current) >= 1) {
        setNetWorthDeltaDirection(
          netWorth > prevNetWorthRef.current ? 'up' : 'down'
        );
        prevNetWorthRef.current = netWorth;
        const t = window.setTimeout(
          () => setNetWorthDeltaDirection(null),
          650
        );
        return () => window.clearTimeout(t);
      }
    }, [netWorth]);

    const cashMeta = formatHudCurrencyTR(cash, 'Nakit');
    const netWorthMeta = formatHudCurrencyTR(netWorth, 'Net Varlık');
    const animatedCash = useCountUp(cash);
    const shownCash = formatHudCurrencyTR(animatedCash, 'Nakit').abbreviated;

    const [infoOpen, setInfoOpen] = useState(false);

    return (
      <header
        aria-label="Oyun Üst Bilgi Çubuğu"
        className="sticky top-0 z-30 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2.5"
        style={{
          background: 'linear-gradient(180deg, var(--g-navy-800), var(--g-navy-900))',
          boxShadow: '0 8px 24px -14px rgba(18,28,68,.8)',
        }}
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-1.5">
          {/* Sol: Gün ve saat */}
          <div className="flex flex-col shrink-0 text-white leading-tight">
            <span data-testid="tycoon-top-day" className="g-display text-lg font-extrabold leading-none">
              Gün {day}
            </span>
            <span
              data-testid="tycoon-game-clock"
              className="inline-flex items-center gap-1.5 text-[13px] font-bold tabular-nums text-white/70 mt-1"
            >
              <span aria-hidden="true" className={`w-2 h-2 rounded-full ${sessionMeta.dotClass}`} />
              {formattedTime}
            </span>
          </div>
          {onSetTimeScale && timeScale !== undefined && (
            <GameSpeedControl
              timeScale={timeScale}
              lastRunningScale={lastRunningScale}
              disabled={speedDisabled}
              onSetTimeScale={onSetTimeScale}
            />
          )}

          {/* Orta: para kutusu; dokununca ayrıntı kartı açılır */}
          <button
            type="button"
            onClick={() => setInfoOpen((v) => !v)}
            aria-label={cashMeta.ariaLabel}
            aria-expanded={infoOpen}
            className={`relative flex-1 min-w-0 max-w-[210px] h-12 pl-1 pr-2 min-[400px]:pr-3 rounded-full flex items-center gap-1.5 cursor-pointer transition-transform ${
              cashDeltaDirection ? 'motion-safe:scale-[1.04]' : ''
            }`}
            style={{
              background: 'rgba(0,0,0,.28)',
              boxShadow: 'inset 0 1px 2px rgba(0,0,0,.35), 0 1px 0 rgba(255,255,255,.08)',
            }}
          >
            <span
              aria-hidden="true"
              className="hidden min-[400px]:flex w-8 h-8 shrink-0 rounded-full items-center justify-center"
              style={{ background: 'linear-gradient(180deg,#ffe08a,var(--g-gold))', boxShadow: '0 2px 0 var(--g-gold-dark)' }}
            >
              <Coins className="w-[18px] h-[18px] text-[#7a4f00]" strokeWidth={2.4} />
            </span>
            <span className="flex-1 min-w-0 flex flex-col items-start justify-center">
            <span
              data-testid="tycoon-top-cash"
              data-full-value={cashMeta.full}
              data-abbreviated-value={cashMeta.abbreviated}
              className={`g-display max-w-full text-left text-[16px] min-[400px]:text-[17px] font-extrabold tabular-nums whitespace-nowrap truncate leading-none pt-0.5 ${
                cashDeltaDirection === 'up'
                  ? 'text-[#7dffbc]'
                  : cashDeltaDirection === 'down'
                  ? 'text-[#ffb4b2]'
                  : 'text-white'
              }`}
            >
              {shownCash}
            </span>
            <span
              data-testid="tycoon-top-networth-inline"
              className="text-[13px] font-bold text-white/70 leading-none tabular-nums whitespace-nowrap truncate max-w-full"
            >
              Net {netWorthMeta.abbreviated}
            </span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`hidden min-[400px]:block w-4 h-4 shrink-0 text-white/60 transition-transform ${infoOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {floatDelta && (
            <span
              key={floatDelta.id}
              aria-hidden="true"
              data-testid="cash-float-delta"
              className={`g-display pointer-events-none absolute left-1/2 top-full mt-1 px-3 py-1 rounded-full text-sm font-extrabold shadow-lg float-up ${
                floatDelta.amount > 0 ? 'bg-[var(--g-green)] text-white' : 'bg-[var(--g-red)] text-white'
              }`}
            >
              {floatDelta.amount > 0 ? '+' : '−'}
              {formatHudCurrencyTR(Math.abs(floatDelta.amount), 'Nakit').abbreviated}
            </span>
          )}

          {/* Sağ: seviye, bildirim, ayarlar */}
          <div className="flex items-center gap-0.5 shrink-0">
            {newsVisible && onOpenNews && (
              <button
                type="button"
                data-testid="top-news-btn"
                onClick={onOpenNews}
                aria-label="Haberler"
                aria-pressed={newsActive}
                className={`relative w-8 h-8 rounded-full flex items-center justify-center before:content-[''] before:absolute before:-inset-1.5 before:rounded-full ${
                  newsActive ? 'bg-[var(--g-gold)] text-[#3a2600]' : 'bg-white/10 hover:bg-white/15 text-white'
                }`}
              >
                <Newspaper className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              data-testid="top-notifications-btn"
              onClick={onOpenNotifications}
              aria-label={`Bildirimler (${unreadNotificationsCount} yeni)`}
              className="relative w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 text-white flex items-center justify-center before:content-[''] before:absolute before:-inset-1.5 before:rounded-full"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationsCount > 0 && (
                <span
                  data-testid="notification-badge-count"
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--g-red)] text-white text-[12px] leading-none font-extrabold flex items-center justify-center ring-2 ring-[var(--g-navy-800)]"
                >
                  {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                </span>
              )}
            </button>
            {onOpenGuide && (
              <button
                type="button"
                data-testid="top-guide-btn"
                onClick={onOpenGuide}
                aria-label="Nasıl oynanır? Rehber"
                className="relative w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 text-white flex items-center justify-center before:content-[''] before:absolute before:-inset-1.5 before:rounded-full"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              data-testid="top-settings-btn"
              onClick={onOpenSettings}
              aria-label="Oyun Ayarları ve Geliştirici Araçları"
              className="relative w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 text-white flex items-center justify-center before:content-[''] before:absolute before:-inset-1.5 before:rounded-full"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {infoOpen && (
          <div className="g-rise max-w-5xl mx-auto mt-2.5 rounded-2xl p-3 grid grid-cols-2 gap-2 text-sm bg-white/[0.06] border border-white/10 text-white">
            <div className="rounded-xl bg-white/[0.06] p-2.5">
              <div className="text-[13px] text-white/60 font-bold">Toplam varlık</div>
              <div
                data-testid="tycoon-top-networth"
                data-full-value={netWorthMeta.full}
                data-abbreviated-value={netWorthMeta.abbreviated}
                className="g-display font-extrabold tabular-nums text-[var(--g-gold)] text-base"
              >
                {netWorthMeta.full}
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.06] p-2.5">
              <div className="text-[13px] text-white/60 font-bold">Nakit</div>
              <div className="g-display font-extrabold tabular-nums text-base">{cashMeta.full}</div>
            </div>
            {!simpleMode && (
            <div className="rounded-xl bg-white/[0.06] p-2.5">
              <div className="text-[13px] text-white/60 font-bold">Aşama</div>
              <div data-testid="tycoon-top-stage" className="g-display font-extrabold text-base">{stage}. aşama</div>
            </div>
            )}
            <div data-testid="tycoon-market-session-badge" className="rounded-xl bg-white/[0.06] p-2.5">
              <div className="text-[13px] text-white/60 font-bold">Borsa</div>
              <div className="g-display font-extrabold text-base">{sessionMeta.shortLabel}</div>
            </div>
            {richRank !== undefined && onOpenRichList && (
              <button
                type="button"
                data-testid="tycoon-top-rich-rank"
                onClick={onOpenRichList}
                className="col-span-2 rounded-xl bg-white/[0.06] p-2.5 flex items-center justify-between text-left"
              >
                <span className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[var(--g-gold)]" />
                  <span className="text-[13px] text-white/60 font-bold">Zenginler listesi</span>
                </span>
                <span className="g-display font-extrabold text-base text-[var(--g-gold)] tabular-nums">
                  {richRank}. sıra ›
                </span>
              </button>
            )}
            {reputation !== undefined && onOpenLifestyle && (
              <button
                type="button"
                data-testid="tycoon-top-lifestyle"
                onClick={onOpenLifestyle}
                className="col-span-2 rounded-xl bg-white/[0.06] p-2.5 flex items-center justify-between text-left"
              >
                <span className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-[var(--g-gold)]" />
                  <span className="text-[13px] text-white/60 font-bold">Lüks alışveriş · itibar</span>
                </span>
                <span className="g-display font-extrabold text-base text-[var(--g-gold)] tabular-nums">
                  {Math.round(reputation)} ›
                </span>
              </button>
            )}
            {onOpenAchievements && (
              <button
                type="button"
                data-testid="tycoon-top-achievements"
                onClick={onOpenAchievements}
                className="col-span-2 rounded-xl bg-white/[0.06] p-2.5 flex items-center justify-between text-left"
              >
                <span className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[var(--g-gold)]" />
                  <span className="text-[13px] text-white/60 font-bold">Başarımlar · haftalık hedefler</span>
                </span>
                <span className="g-display font-extrabold text-base text-[var(--g-gold)]">›</span>
              </button>
            )}
            {wealthTaxNote && (
              <div
                data-testid="tycoon-wealth-tax-note"
                className="col-span-2 rounded-xl bg-white/[0.06] p-2.5 text-[13px] text-white/80 font-semibold"
              >
                {wealthTaxNote}
              </div>
            )}
            <div className="col-span-2 text-[13px] text-white/50 text-center font-semibold">{formatDateTR(dateISO)}</div>
          </div>
        )}
      </header>
    );
  }
);
