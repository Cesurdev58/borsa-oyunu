/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * OYUN DENGESİ: tek yerde toplanan, oynanışı doğrudan etkileyen sayılar.
 * Yalnızca sabit içerir; hiçbir motoru içe aktarmaz (döngü oluşturmaz).
 */

/**
 * İLK DÜKKÂN KAPISI
 * Eskiden ilk dükkân için net değerin 120.000 TL olması gerekiyordu; borsa yılda ~%80 getirdiği için
 * bu, oyunun ilk 130–180 gününü (15 dk/gün ile 32–44 gerçek saat) yalnızca beklemekle geçirtiyordu.
 * Şimdi kapı "borsayı öğren" görevleridir (engine/FirstShopGate.ts): bir hisse al, ikinci bir sektörden
 * hisse al, bir hisse sat. Üçü bitince ilk dükkân açılır (normalde ilk 3–5 gerçek dakika).
 * Bu sayı yalnızca "zaten zengin" kısayoludur: net değeri bunu geçen oyuncu (ör. testler, çok parayla
 * başlayan oyun) görevleri yapmadan da dükkân açabilir.
 */
export const FIRST_SHOP_MIN_NET_WORTH = 120_000;

/**
 * OYUN TEMPOSU (hızlı başlangıç)
 * Tycoon oyunlarında başta her şey hızlı olur, imparatorluk büyüdükçe yavaşlar.
 * Oyuncunun seçtiği gün uzunluğu (15/30/45/60 dk) üst sınırdır; kariyerin başında gün daha kısadır:
 *  - şirket kurulana kadar (borsa + dükkân dönemi): bir oyun günü en fazla TEMPO_EARLY_MINUTES gerçek dakika
 *  - şirket kurulduktan sonra, halka arza kadar: en fazla TEMPO_COMPANY_MINUTES
 *  - halka arz / holding: oyuncunun seçtiği gün uzunluğu
 * Ayarlardan "Hızlı başlangıç" kapatılırsa her zaman seçilen gün uzunluğu geçerlidir.
 * Ölçüm: `npm run kariyer` (scripts/kariyer-hizi.ts) her önemli anın kaç gerçek dakikada geldiğini yazar.
 */
export const TEMPO_EARLY_MINUTES = 4;
export const TEMPO_COMPANY_MINUTES = 8;
/**
 * PORTFÖY YÖNETİCİSİ (borsa otomasyonu, engine/AutoInvestEngine.ts)
 * Bir kez işe alma ücreti; her gün sonunda kenardaki paranın fazlası eşit sepete yatırılır.
 */
export const AUTO_INVEST_HIRE_FEE = 50_000;
export const AUTO_INVEST_DEFAULT_RESERVE = 100_000;
/** Bundan küçük fazlalar yatırılmaz (komisyon boşa gitmesin) */
export const AUTO_INVEST_MIN_CHUNK = 5_000;

/**
 * PRESTİJ: YENİ ŞEHİRDE BAŞLA (engine/PrestigeEngine.ts)
 * Toplam varlığı PRESTIGE_MIN_NET_WORTH'u geçen oyuncu imparatorluğunu bırakıp yeni bir şehirde
 * sıfırdan başlayabilir. Bıraktığı servete göre kalıcı yıldız kazanır (eşikler aşağıda, en çok
 * PRESTIGE_MAX_STARS toplam). Yıldız başına: başlangıç parası +PRESTIGE_START_CASH_PER_STAR,
 * dükkân müşterisi +%PRESTIGE_CUSTOMER_PCT_PER_STAR, hedef ödülleri +%PRESTIGE_REWARD_PCT_PER_STAR.
 */
export const PRESTIGE_MIN_NET_WORTH = 15_000_000;
/**
 * [servet eşiği, o yeni şehirde kazanılan yıldız] (en yüksek uyan eşik geçerli).
 * `npm run prestij-sure` ile ölçüldü: 5. yıldız (1 Mr) güçlü sektörde (teknoloji/savunma) ~65–80 gerçek saat,
 * 1. yıldız ~10 saat (15 Mn). Enerji gibi zayıf sektörler daha uzun sürer (bilinçli zorluk farkı).
 */
export const PRESTIGE_STAR_THRESHOLDS: ReadonlyArray<readonly [number, number]> = [
  [15_000_000, 1],
  [40_000_000, 2],
  [120_000_000, 3],
  [400_000_000, 4],
  [1_000_000_000, 5],
];
export const PRESTIGE_MAX_STARS = 10;
/** Yıldız başına: başlangıç parası (1 yıldızda 100 bin + 50 bin = 150 bin), müşteri, dükkân geliri */
export const PRESTIGE_START_CASH_PER_STAR = 50_000;
export const PRESTIGE_CUSTOMER_PCT_PER_STAR = 8;
export const PRESTIGE_SHOP_REVENUE_PCT_PER_STAR = 5;
export const PRESTIGE_REWARD_PCT_PER_STAR = 20;
/** En az 1 yıldızı olan oyuncunun YENİ şehirdeki ilk dükkânının kurulum indirimi (%) */
export const PRESTIGE_FIRST_SHOP_DISCOUNT_PCT = 20;
/** Her yıldız 1 kalıcı prestij puanı verir; puanlar prestij avantajlarına harcanır (data/prestigePerks.ts) */
export const PRESTIGE_POINTS_PER_STAR = 1;

/** Çevrimdışı ilerleme gerçek süreyle sınırlıdır (dakika); gün sayısı gün uzunluğundan hesaplanır. */
export const OFFLINE_MAX_REAL_MINUTES = 60;
export const OFFLINE_MAX_GAME_DAYS_CAP = 5;
/**
 * Sekme arka plandan dönünce (ya da sayfa açılınca) en az bu kadar gerçek saniye geçtiyse
 * çevrimdışı ilerleme işlenir ve "Tekrar hoş geldin" penceresi açılır (`engine/OfflineResume.ts`).
 * Daha kısa aralar sessizce atlanır (eski davranış).
 */
export const OFFLINE_RESUME_MIN_REAL_SECONDS = 60;

/**
 * DÜKKÂN MÜDÜRÜ
 * Müdür, dükkânı oyuncu yerine yönetir: rafları dükkân kasasından doldurur ve kasada biriken
 * fazla kârı oyuncunun cebine aktarır. Karşılığında günlük maaş alır.
 * Denge hedefi (`npm run balans`, "MÜDÜR" bölümü): müdürlü dükkân, her gün elle yönetilen dükkânın
 * kârının yaklaşık %70–85'ini kazanır. Yani müdür zahmeti alır ama elle yönetmek hâlâ biraz daha kârlıdır.
 */
export const MANAGER_MIN_SHOP_LEVEL = 2;
/**
 * Haritadaki "Müdür gerekli" uyarısı: müdür tutulabilecek, müdürü olmayan kişisel dükkân dün
 * satabileceği malın en az bu kadarını raf boşaldığı için satamadıysa (`CityOpeningQuote.shopIssueKinds`).
 */
export const MANAGER_NEEDED_UNMET_SHARE = 0.1;
/** Haritadaki "Depo kapasitesi dolu" uyarısı: depo bu oranda doluysa. */
export const WAREHOUSE_FULL_SHARE = 0.95;
/** Müdürün sabit günlük maaşı = dükkân türünün çalışan maaşı × bu katsayı */
export const MANAGER_WAGE_MULTIPLIER = 0.2;
/** Müdür primi: müdürden önceki günlük kârın bu payı (yalnızca kârlı günlerde) */
export const MANAGER_PROFIT_SHARE = 0.15;
/** İşe alma ücreti = sabit günlük maaş × bu katsayı (bir kez) */
export const MANAGER_HIRE_FEE_DAYS = 30;
/** Müdür kasada en az bu kadar günlük gideri bırakır */
export const MANAGER_CASH_RESERVE_DAYS = 3;
/** Kasa, ayrılan payın bu katını geçince fazlası oyuncuya aktarılır */
export const MANAGER_SWEEP_TRIGGER_MULT = 3;

/**
 * GEÇ OYUN DENGESİ (şirket ve holding aşaması)
 * Ölçüm: `npm run balans` → "ŞİRKET" bölümü (hep en çok yatırım yapan oyuncu, 900 gün).
 * Eskiden şirket satışı yalnızca kendi kapasitesine bağlıydı: fabrikayı büyüttükçe sınırsız satılıyordu
 * ve şirket ~90 günde bir ikiye katlanıyordu. Artık her sektörün sınırlı bir pazarı var.
 */

/** Rakip (NPC) şirketlerin büyüklük katsayısı: hisse sayısı, kapasite, personel ve bilanço bu katla büyütülür.
 *  Hisse fiyatı değişmez (borsa aşaması aynı kalır), yalnızca şirketin toplam değeri ve devralma bedeli büyür. */
export const NPC_SCALE = 50;
/** Oyun başında adı bilinen rakiplerin, kendi sektör pazarındaki toplam payı */
export const RIVAL_START_SHARE = 0.45;
/** Oyuncunun pazar payı %P iken rakiplerin müşterisi P × bu oran kadar azalır */
export const RIVAL_PRESSURE = 0.5;
/** Oyuncunun boş pazardan alabileceği pay: taban + şirketin çekiciliği (fiyat, kalite, pazarlama) */
export const MARKET_REACH_BASE = 0.55;

/** Fabrika kapasite yatırımının birim maliyet katsayısı (sektörün birim kapasite maliyeti × bu sayı). Eskiden 4. */
export const CAPEX_UNIT_MULTIPLIER = 9;

/**
 * Şirket ürününün satış fiyatı tavanı: sektörün normal birim fiyatı × bu sayı.
 * Eskiden üst sınır yoktu; fiyat 99999… yazılınca talep tabanı (%1 pay) yüzünden
 * her gün binlerce ürün o fiyattan satılıyor, kasa 10^36 TL'ye çıkıyordu.
 * 3 katta talep zaten neredeyse sıfırdır, normal oyunda bu sınıra takılınmaz.
 */
export const COMPANY_SALE_PRICE_MAX_MULTIPLIER = 3;

/** Dükkân ürün fiyatı sınırları: adil fiyatın (piyasa fiyatı × (1 + dükkânın brüt marjı)) katı. Çubuk 0,8–1,6. */
export const SHOP_PRICE_MIN_MULTIPLIER = 0.5;
export const SHOP_PRICE_MAX_MULTIPLIER = 2;

/** Sektörün normal birim fiyatına göre şirket satış fiyatının tavanı (TL). */
export function maxCompanySalePrice(sectorUnitPrice: number): number {
  return Math.round(Math.max(10, sectorUnitPrice) * COMPANY_SALE_PRICE_MAX_MULTIPLIER);
}

/** Şirket kurumlar vergisi dilimleri (günlük vergi öncesi kâr). İlk dilim ekonomideki temel orandır (%25). */
export const CORPORATE_TAX_BRACKETS: { upToDaily: number; extraRate: number }[] = [
  { upToDaily: 150_000, extraRate: 0 },
  { upToDaily: 600_000, extraRate: 0.07 },
  { upToDaily: Infinity, extraRate: 0.15 },
];

/** Servet vergisi: her 30 günde bir, (nakit + hisse − borç) bu eşiği aşan kısmından yıllık oranın 1/12'si */
export const WEALTH_TAX_FREE_AMOUNT = 20_000_000;
export const WEALTH_TAX_ANNUAL_RATE = 0.03;
export const WEALTH_TAX_PERIOD_DAYS = 30;

/** Borsadan normal alımla bir rakibin en fazla bu yüzdesine sahip olunabilir; fazlası için devralma teklifi gerekir */
export const MARKET_BUY_MAX_OWNERSHIP_PCT = 30;

/** Şirketten "yönetici maaşı / huzur hakkı" olarak çekilebilecek günlük üst sınır: max(taban, günlük cironun payı) */
export const EXECUTIVE_PAY_DAILY_MIN = 25_000;
export const EXECUTIVE_PAY_REVENUE_SHARE = 0.03;

/** Şirketi olmayan oyuncunun bireysel kredisine eklenen faiz (yıllık). Borsa getirisiyle ucuz kredi arbitrajını önler. */
export const PERSONAL_LOAN_EXTRA_SPREAD = 0.2;

/** Aynı türden her ek dükkân, o türdeki bütün dükkânların müşterisini paylaştırır: 1 / (1 + bu sayı × (adet − 1)) */
export const SHOP_SAME_TYPE_CROWDING = 0.15;

/** Kontrol edilen (devralınan) rakibin günlük net kârından, sahiplik payı oranında oyuncuya aktarılan kısım */
export const HOLDING_PAYOUT_RATIO = 0.6;

/**
 * EKONOMİ TUTARLILIĞI (kredi, fiyat, işletme kredisi)
 * Yeni sabitler bu başlık altında toplanır; ilgili motorlar yalnızca buradan okur.
 */

/** Banka kredisi ve banka dışı borçlar için tek yıllıklaştırma standardı (gün). Eskiden bazı borçlar /252 kullanıyordu. */
export const DEBT_INTEREST_DAYS_PER_YEAR = 365;

/**
 * Aşırı fiyatlama sınırı (dükkân satış fiyatı ÷ adil fiyat).
 * Eskiden talep her durumda en az %8'e düşüp duruyordu; adil fiyatın 10 katında bile satış sürüyordu.
 *  - oran ≤ ELASTIC_MAX: mevcut elastik formül
 *  - ELASTIC_MAX < oran ≤ HIGH_MAX: talep çarpanı en çok HIGH_CAP
 *  - HIGH_MAX < oran ≤ EXTREME_MAX: talep çarpanı en çok EXTREME_CAP
 *  - oran > EXTREME_MAX: normal talep 0
 */
export const PRICE_RATIO_ELASTIC_MAX = 1.5;
export const PRICE_RATIO_HIGH_MAX = 2.0;
export const PRICE_RATIO_EXTREME_MAX = 3.0;
export const PRICE_DEMAND_CAP_HIGH = 0.05;
export const PRICE_DEMAND_CAP_EXTREME = 0.01;

/**
 * Taksit gecikmesi: kaç farklı vade (taksit günü) ödenmeden geçerse kredi temerrüde düşer.
 * Aynı vadenin tekrar tekrar denenmesi tek vade sayılır.
 */
export const LOAN_DEFAULT_MISSED_DUE_DATES = 3;
/** Ödenemeyen taksit, bakiye yetince en erken kaç günde bir yeniden denenir. */
export const LOAN_RETRY_INTERVAL_DAYS = 3;

/**
 * TEMPO VE İLK 30 DAKİKA (ilk dükkân, ilk çalışan, işletme sermayesi)
 * Hedef süreler (1x, hızlı başlangıçta gün = 2 gerçek dk): ilk dükkân 4–6 dk, ilk küçük yükseltme 8–12 dk,
 * ilk manuel çalışan 12–18 dk, ilk dükkân seviye yükseltmesi 18–25 dk. Ölçüm: `npm run kariyer`.
 */

/** İlk dükkân kapısı: ilk alıştan sonra en az bu kadar oyun günü geçmeli ("piyasayı bir gün izle"). */
export const FIRST_SHOP_GATE_MARKET_DAYS = 1;

/**
 * İlk (kişisel) dükkân BUFE ise oyuncu kendisi çalışır: çalışan sayısı 0'dır ve talep, normal personel
 * kapasitesinin bu kadarı (%65) ile işler. İlk çalışan alınınca normal personel hesabı devreye girer.
 */
export const OWNER_STAFF_CAPACITY = 0.65;
/** BUFE için "İlk çalışanını işe al" bedeli (günlük maaş staffDailyWagePerPerson'dan aynen sürer). */
export const FIRST_EMPLOYEE_HIRE_FEE_BUFE = 2_000;

/** BUFE açılışında önerilen işletme sermayesi (dükkân kasası + cepte kalan serbest para). Diğer türlerde kurulum maliyetiyle ölçeklenir. */
export const RECOMMENDED_WORKING_CAPITAL_BUFE = 15_000;
/** BUFE kurulum maliyeti (25.000 + 10.000); diğer türlerin önerisi bu oranla ölçeklenir. */
export const RECOMMENDED_WORKING_CAPITAL_SETUP_BASE = 35_000;

/**
 * Onboarding sessizliği: ilk bu kadar oyun günü karar kartı çıkmaz (hızlı başlangıçta 5 gün = 10 gerçek dk).
 * Ölçüm (20 tohum, ilk 15 gün = 30 dk): ortalama 4,8 karar kartı (en çok 7), ilk kart 3.–6. günde;
 * her kart 2 günde (4 dk) cevapsız kalıp B'ye düştüğü için ilk dükkân, ilk yükseltme ve ilk çalışan sırasında kartlar yığılıyordu.
 */
export const ONBOARDING_QUIET_DAYS = 5;

// ============================================================
// ARAYÜZ VE İLK OYUNCU DENEYİMİ (plan Bölüm 4)
// ============================================================
/** Dükkân kasasında işletme parası olarak bırakılan tutar; fazlası "tahsil edilebilir kâr" sayılır */
export const SHOP_CASH_KEEP = 5_000;
/** Bundan küçük kasa fazlası tahsil edilebilir sayılmaz */
export const SHOP_COLLECT_MIN = 1_000;
/** Kayıttaki onboarding alanının sürümü */
export const ONBOARDING_VERSION = 2;

// ==============================================
// YÜKSELTME NAKİT GÜVENLİK REZERVİ (dükkân küçük yükseltmeleri)
// ============================================================
/** Rezervde sayılan gider günü: kira + maaşın bu kadar günlüğü (upgradeSafetyReserve = 7 gün kira + 7 gün maaş + önerilen stok siparişi). */
export const UPGRADE_RESERVE_DAYS = 7;
/** Yükseltmeden sonra kalan nakit bu kadar günlük gideri karşılıyorsa YEŞİL. */
export const UPGRADE_RESERVE_GREEN_DAYS = 14;
/** En az bu kadar gün (ve yeşilin altı) SARI; bunun altı KIRMIZI. Stok yenileme parası da kalmıyorsa KRİTİK. */
export const UPGRADE_RESERVE_YELLOW_DAYS = 7;

// ---------------------------------------------------------------------------
// ORTA OYUN KİLOMETRE TAŞLARI (20 dk – 3 saat) — engine/Milestones.ts, engine/CareerGoals.ts
// ---------------------------------------------------------------------------
/** "7 kârlı gün" hedefi için gereken ardışık kârlı gün sayısı */
export const MILESTONE_PROFIT_STREAK_DAYS = 7;
/** Kârlı gün ödülü: geçici müşteri bonusu (çarpan ve gün sayısı) */
export const MILESTONE_STREAK_BOOST_MULT = 1.05;
export const MILESTONE_STREAK_BOOST_DAYS = 7;
/** "Günlük ciro" hedefi (kişisel dükkânların bir günlük toplam satışı, ₺) */
export const MILESTONE_DAILY_REVENUE_TARGET = 5_000;
/** "Toplam müşteri" hedefi ve ödülü (kalıcı müşteri artışı, %) */
export const MILESTONE_CUSTOMER_TARGET = 100;
export const MILESTONE_CUSTOMER_BONUS_PCT = 2;
/** 250 bin ₺ net değer ödülü olan dekorasyon/raf: küçük kalıcı müşteri artışı (%) */
export const MILESTONE_DECORATION_BONUS_PCT = 1;
/** "Üst üste faaliyet" hedefi (gün) */
export const MILESTONE_ACTIVE_STREAK_DAYS = 30;
/** İkinci dükkân hazırlığı: cepte, en ucuz dükkânın açılış maliyetinin bu katı kadar serbest nakit olmalı */
export const MILESTONE_SECOND_SHOP_CASH_FACTOR = 1.3;
/** İkinci dükkân hazırlığı ödülü: bir sonraki dükkân açılışında maliyet indirimi (%) */
export const MILESTONE_SHOP_OPEN_DISCOUNT_PCT = 10;
// ---------------------------------------------------------------------------
// ÇEVRİMDIŞI İFLAS KORUMASI (engine/OfflineProgress.ts)
// ---------------------------------------------------------------------------
/** Çevrimdışı iflas koruması: dükkân kira+maaşı için bu kadar günlük karşılık yoksa faaliyetler durur */
export const OFFLINE_SAFETY_RUNWAY_DAYS = 2;

/**
 * DÜKKÂN YILDIZI (1.0 ★ – 5.0 ★) VE MÜŞTERİ YORUMLARI (engine/ShopRatingEngine.ts)
 * 4 sütun (Ürün Dengesi, Fiyat Adaleti, Raf Sürekliliği, Hizmet & Ortam), her biri 0–100, eşit ağırlık.
 * Gün kapanışında memnuniyet (`customerSatisfaction`) bu puana doğru SHOP_RATING_BLEND kadar yaklaşır (tek günde sıçramaz).
 * Yıldız = 1 + memnuniyet / 100 × 4. Kademe çarpanı ESKİ memnuniyet çarpanının (0,65 + memnuniyet × 0,55) YERİNE geçer;
 * üstüne eklenmez. Kademeler arası geçiş yumuşaktır (SHOP_STAR_CUSTOMER_CURVE noktaları arasında doğrusal).
 */
export const SHOP_RATING_BLEND = 0.2;
/**
 * Denge ayarı: yıldız kademesinin müşteri × sepet çarpanı bununla çarpılır. Böylece tipik iyi yönetilen dükkân
 * (≈4,3–4,6 ★) eski memnuniyet çarpanıyla (memnuniyet ~95 → ×1,17) aynı yerde durur; `npm run balans` geri dönüşleri
 * değişmez. Kademe farkı (kötü dükkân −, efsane +) korunur. Ölçülerek ayarlandı.
 */
export const SHOP_STAR_DEMAND_CALIBRATION = 0.98;
/**
 * Hizmet & Ortam sütunu ağırlıkları (toplam 1). Yalnızca çalışanı tam, yükseltmesiz dükkân ~50 puan alır:
 * böylece temel iyi dükkân ~4,4 ★ (Semtin Gözdesi) olur; Efsane Mekân yükseltme + eğitim + sigorta ister.
 */
export const SHOP_SERVICE_WEIGHTS = { staff: 0.6, trained: 0.12, insurance: 0.08, upgrades: 0.2 } as const;
export const SHOP_REVIEWS_MAX = 10;
export interface ShopStarTierDef {
  id: 'BAD' | 'STANDARD' | 'LOVED' | 'FAVORITE' | 'LEGEND';
  minStars: number;
  labelTR: string;
  customerMult: number;
  basketMult: number;
  /** Günlük ticari itibar bonusu (100 tavanlı) */
  dailyReputation: number;
}
export const SHOP_STAR_TIERS: readonly ShopStarTierDef[] = [
  { id: 'BAD', minStars: 1.0, labelTR: 'Kötü Şöhret', customerMult: 0.72, basketMult: 1.0, dailyReputation: 0 },
  { id: 'STANDARD', minStars: 2.5, labelTR: 'Standart Esnaf', customerMult: 1.0, basketMult: 1.0, dailyReputation: 0 },
  { id: 'LOVED', minStars: 3.5, labelTR: 'Sevilen Mekân', customerMult: 1.08, basketMult: 1.0, dailyReputation: 0 },
  { id: 'FAVORITE', minStars: 4.3, labelTR: 'Semtin Gözdesi', customerMult: 1.15, basketMult: 1.05, dailyReputation: 0 },
  { id: 'LEGEND', minStars: 4.8, labelTR: 'Efsane Mekân', customerMult: 1.22, basketMult: 1.1, dailyReputation: 1 },
];
/** Yumuşak geçiş: [yıldız, müşteri çarpanı, sepet çarpanı] — kademelerin ortası; aradaki yıldızlar doğrusal. */
export const SHOP_STAR_CURVE: ReadonlyArray<readonly [number, number, number]> = [
  [1.0, 0.72, 1.0],
  [2.0, 0.72, 1.0],
  [3.0, 1.0, 1.0],
  [3.85, 1.08, 1.0],
  [4.5, 1.15, 1.05],
  [4.9, 1.22, 1.1],
];
