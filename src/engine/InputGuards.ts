/**
 * Oyuncu girdisi bekçisi: SimulationEngine'in oyuncu eylemlerine gelen sayılar burada denetlenir.
 *
 * Neden: 2026-12-01'de oyuncu şirket fiyatını 99999… yapıp kasayı 10^36 TL'ye çıkardı; ardından
 * yapılan uç değer taraması 23 benzer açık buldu (NaN net servet, sonsuz bütçe, denetimsiz kredi).
 * Tek tek yamamak yerine her eylemin girişinde ortak kural uygulanır:
 *  - sayı olmayan (NaN) ya da sonsuz değer reddedilir,
 *  - mutlak değeri MAX_PLAYER_INPUT_NUMBER'ı aşan değer reddedilir (kayan nokta taşması, anlamsız büyüklük).
 * Eksi/sıfır gibi eyleme özgü kurallar ilgili motorda kalır.
 */

/** Oyuncunun girebileceği en büyük sayı: 1 trilyon (TL, adet, gün… hepsi için yeterince büyük). */
export const MAX_PLAYER_INPUT_NUMBER = 1_000_000_000_000;

/**
 * Girdideki ilk geçersiz sayıyı bulur (iç içe nesne/dizi, en çok 3 kat).
 * Geçerliyse null, değilse oyuncuya gösterilecek Türkçe mesaj döner.
 */
export function invalidPlayerNumber(input: unknown, depth = 0): string | null {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return 'Geçerli bir sayı gir.';
    if (Math.abs(input) > MAX_PLAYER_INPUT_NUMBER) return 'Girilen sayı çok büyük.';
    return null;
  }
  if (depth >= 3 || input === null || typeof input !== 'object') return null;
  for (const v of Array.isArray(input) ? input : Object.values(input as Record<string, unknown>)) {
    const bad = invalidPlayerNumber(v, depth + 1);
    if (bad) return bad;
  }
  return null;
}

/**
 * Reddedilen eylem için başarısız sonuç. Eylemlerin dönüş tiplerindeki sayısal alanlar 0,
 * nesne alanları null olur; arayüz yalnızca success/message okur.
 */
export function rejectedPlayerInput<T>(message: string): T {
  return {
    success: false,
    message,
    capitalSpent: 0,
    totalCost: 0,
    netProceeds: 0,
    realizedPnL: 0,
    netAmountTransferred: 0,
    unitsSold: 0,
    cashProceeds: 0,
    cashGenerated: 0,
    order: null,
    transaction: null,
    loan: null,
    project: null,
  } as unknown as T;
}

/** Sonlu değilse varsayılanı kullanır (çok alanlı sonuç dönen IPO/devralma gibi eylemler için). */
export function finiteOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}
