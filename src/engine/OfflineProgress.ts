/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ÇEVRİMDIŞI İFLAS KORUMASI (süre sınırı `TempoRules.maxOfflineGameDays` / `OFFLINE_MAX_REAL_MINUTES`'tadır)
 *  - Satışlar zaten stoğa bağlıdır (stok bitince satış olmaz; kişisel dükkânda otomatik mal ikmali yoktur);
 *    maaş, kira ve kredi taksiti normal işler.
 *  - İflas koruması: oyuncu yokken kimse iflas ettirilmez. Her oyun gününden ÖNCE `offlineDanger` bakılır;
 *    risk varsa faaliyetler orada durur (`state.offlinePause`), oyun duraklatılır ve oyuncu dönünce karar verir.
 * Yalnızca modelleri ve denge sabitlerini içe aktarır (döngü oluşmaz).
 */
import { OFFLINE_SAFETY_RUNWAY_DAYS } from '../data/gameBalance';
import type { SimulationState } from '../models/simulation';

export type OfflineDangerKind = 'CASH' | 'LOAN' | 'SHOP' | 'COMPANY';

export interface OfflinePause {
  kind: OfflineDangerKind;
  /** Oyuncuya gösterilen açıklama */
  message: string;
  /** Önerilen ilk adım */
  advice: string;
  /** Faaliyetlerin durduğu oyun günü */
  day: number;
  /** Kaç oyun dakikası işlenmeden kaldı (kaybolur; yalnızca bilgi) */
  skippedGameMinutes: number;
}

const personalShops = (s: SimulationState) => (s.tradeState?.shops ?? []).filter((x) => !x.isCompanyBranch);

/**
 * Bir sonraki oyun gününe girmeden önce "iflas sınırı" kontrolü. Risk yoksa null.
 * Kurallar kasıtlı olarak ihtiyatlıdır: gerçek iflas ya da temerrüt olmadan DURUR.
 */
export function offlineDanger(state: SimulationState): Omit<OfflinePause, 'day' | 'skippedGameMinutes'> | null {
  if (state.cash < 0) {
    return { kind: 'CASH', message: 'Cebindeki para eksiye düştü.', advice: 'Hisse sat ya da dükkân kasasından para çek.' };
  }
  // Kredi: yarın ya da bugün vadesi gelen taksit için nakit yetmiyorsa
  for (const loan of state.activeLoans ?? []) {
    if (loan.status !== 'ACTIVE' && loan.status !== 'DELINQUENT') continue;
    if (loan.nextPaymentGameDay <= state.day + 1 && state.cash < loan.installmentAmount) {
      return {
        kind: 'LOAN',
        message: 'Yaklaşan kredi taksiti için cebinde yeterli para yok; ödeme kaçarsa kredin batabilirdi.',
        advice: 'Taksit için nakit hazırla (hisse sat ya da dükkân kâr al), sonra devam et.',
      };
    }
  }
  // Dükkânlar: kira + maaş için birkaç günlük karşılık
  const shops = personalShops(state);
  if (shops.length > 0) {
    const daily = shops.reduce((a, sh) => a + (sh.dailyRent ?? 0) + (sh.staffCount ?? 0) * (sh.staffDailyWagePerPerson ?? 0), 0);
    const cover = shops.reduce((a, sh) => a + Math.max(0, sh.cashAccountBalance ?? 0), 0) + Math.max(0, state.cash);
    if (daily > 0 && cover < daily * OFFLINE_SAFETY_RUNWAY_DAYS) {
      return {
        kind: 'SHOP',
        message: 'Dükkânlarının kira ve maaşını karşılayacak para bitmek üzere; devam etseydi dükkânlar zarara batardı.',
        advice: 'Dükkân kasasına para koy ya da kâr getiren dükkânlardan nakit topla.',
      };
    }
  }
  const pc = state.playerCompany;
  if (pc && (pc.isBankrupt || (pc.financials?.cash ?? 0) < 0)) {
    return {
      kind: 'COMPANY',
      message: 'Şirket kasası tükendi; devam etseydi şirket iflas edebilirdi.',
      advice: 'Şirkete sermaye koy ya da giderleri (personel, yatırım) azalt.',
    };
  }
  return null;
}
