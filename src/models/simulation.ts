/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PlayerCompany } from './company';
import { MacroEconomyState } from './economy';
import {
  CentralLedgerState,
  CollateralItem,
  FinancialIntegrityAuditReport,
  LoanContract,
} from './finance';
import { ControlThresholdLevel, MarketStock } from './market';
import { NewsEvent } from './news';
import { InstitutionalFund, PlayerFinancialState, PortfolioPosition } from './player';
import { TradeUniverseState } from './trade';
import { PendingOrder, TransactionRecord } from './transactions';

export enum SimulationStage {
  STAGE_1_RETAIL_INVESTOR = 1,
  STAGE_2_ENTREPRENEUR = 2,
  STAGE_3_IPO_PUBLIC = 3,
  STAGE_4_HOLDING_MONOPOLY = 4,
}

export type MarketSession =
  | 'MARKET_CLOSED'
  | 'PRE_OPEN'
  | 'MARKET_OPEN'
  | 'AFTER_HOURS';

export type RealMinutesPerGameDayOption = 15 | 30 | 45 | 60;

export type TimeScaleOption = 0 | 1 | 2;

export interface OfflineProgressSummary {
  realSecondsElapsed: number;
  gameMinutesAdvanced: number;
  gameDaysAdvanced: number;
  ordersExecuted: number;
  ordersExpired: number;
  productionCompleted: number;
  revenueGenerated: number;
  expensesPaid: number;
  researchProgress: number;
  dividendsCollected: number;
  newsGenerated: number;
  startNetWorth: number;
  endNetWorth: number;
  warnings: string[];
  /** İflas sınırında durduysa neden ve ne yapılacağı (oyuncu dönünce karar verir) */
  pause?: import('../engine/OfflineProgress').OfflinePause;
}

export interface StageUnlockStatus {
  stage1Retail: boolean;
  stage2Entrepreneur: boolean;
  stage3Ipo: boolean;
  stage4Holding: boolean;
}

export interface IPOEligibilityResult {
  eligible: boolean;
  minOperatingDaysRequired: number;
  currentOperatingDays: number;
  minAnnualRevenueRequired: number;
  currentAnnualRevenue: number;
  minEbitdaRequired: number;
  currentEbitda: number;
  minEquityRequired: number;
  currentEquity: number;
  minGovernanceScoreRequired: number;
  currentGovernanceScore: number;
  maxDebtToEbitdaAllowed: number;
  currentDebtToEbitda: number;
  reasons: string[];
}

export interface IPOExecutionResult {
  success: boolean;
  message: string;
  ticker: string;
  offerPrice: number;
  priceRangeMin: number;
  priceRangeMax: number;
  fairPricePerShare: number;
  primaryNewSharesIssued: number;
  secondaryExistingSharesSold: number;
  offeredShares: number;
  subscribedShares: number;
  institutionalDemandShares: number;
  retailDemandShares: number;
  oversubscriptionMultiple: number;
  grossProceeds: number;
  underwritingFee: number;
  netProceedsToPlayerCash: number;
  netProceedsToCompanyTreasury: number;
  newTotalShares: number;
  remainingPlayerOwnershipPct: number;
  firstDayClosingPrice: number;
  fundParticipations: Array<{
    fundName: string;
    strategyType: string;
    sharesAllocated: number;
    capitalCommitted: number;
  }>;
}

export interface TakeoverResult {
  success: boolean;
  message: string;
  ticker: string;
  companyName: string;
  previousOwnershipPct: number;
  newOwnershipPct: number;
  controlLevelBefore: ControlThresholdLevel;
  controlLevelAfter: ControlThresholdLevel;
  sharesAcquiredInTender: number;
  tenderOfferPrice: number;
  controlPremiumPct: number;
  defenseTriggered: boolean;
  rivalBidOccurred: boolean;
  rivalBidPremiumPct: number;
  debtFinancingUsed: number;
  interestRateOnFinancing: number;
  integrationCostPaid: number;
  totalTenderCost: number;
  estimatedDailySynergyDividend: number;
}

export interface AccountingAuditResult {
  valid: boolean;
  checkedDay: number;
  playerNetWorthEquationValid: boolean;
  companyBalanceSheetsValid: boolean;
  pricesValid: boolean;
  errors: string[];
}

/** Gün sonu raporu: 00:00'da biten günün özeti (yalnızca gösterim; ekonomiyi etkilemez). */
export interface DayReport {
  /** Biten gün */
  day: number;
  /** Günün kazancı önceki rekoru en az %15 geçti (DayReportEngine.markRecordDay) */
  isRecord?: boolean;
  netWorthStart: number;
  netWorthEnd: number;
  cashEnd: number;
  market: {
    /** Fiyat hareketinden gelen kâr/zarar (alım-satım tutarı hariç) */
    pnl: number;
    portfolioValue: number;
    trades: number;
    best?: { ticker: string; pct: number };
    worst?: { ticker: string; pct: number };
  };
  dividends: number;
  holdingIncome: number;
  shops: Array<{
    shopId: string;
    name: string;
    shopType: string;
    revenue: number;
    profit: number;
    customers: number;
  }>;
  shopsRevenue: number;
  shopsProfit: number;
  company?: {
    name: string;
    revenue: number;
    costs: number;
    profit: number;
    marketSharePct?: number;
  };
  wealthTax: number;
}

export interface DailyLogEntry {
  day: number;
  dateISO: string;
  stage: SimulationStage;
  cash: number;
  portfolioMarketValue: number;
  privateCompanyEquityValue: number;
  accruedDividends: number;
  totalDebt: number;
  netWorth: number;
  marketIndexValue: number;
  dividendsReceivedToday: number;
  holdingSynergyReceivedToday: number;
  headlineNews: string;
  actionsTaken: string[];
  integrityValid: boolean;
}

export interface BatchSimulationSummary {
  daysSimulated: number;
  startDay: number;
  endDay: number;
  startNetWorth: number;
  endNetWorth: number;
  netWorthChange: number;
  netWorthChangePct: number;
  startCash: number;
  endCash: number;
  cashChange: number;
  startPortfolioValue: number;
  endPortfolioValue: number;
  portfolioChange: number;
  totalDividendsCollected: number;
  totalSynergyCollected: number;
  executedTransactionsCount: number;
  bestPerformingStocks: Array<{ ticker: string; name: string; returnPct: number }>;
  worstPerformingStocks: Array<{ ticker: string; name: string; returnPct: number }>;
  generatedNewsCount: number;
  ipoEvents: string[];
  takeoverEvents: string[];
  companyRevenueDelta: number;
  companyEbitdaDelta: number;
  integrityErrors: string[];
}

export interface CitySavedState {
  unlockedDistricts: string[];
  buildingVisualLevels: Record<string, number>;
  activeConstructions: Array<{
    projectId: string;
    buildingId: string;
    stage: 'PARCEL_PREP' | 'FOUNDATION_SCAFFOLD' | 'NEAR_COMPLETION' | 'COMPLETED';
    progressPct: number;
    estimatedCompletionDay: number;
  }>;
  parcelStates: Record<string, 'LOCKED' | 'UNLOCKED' | 'UNDER_CONSTRUCTION' | 'BUILT'>;
  lastCameraPanX: number;
  lastCameraPanY: number;
  lastZoomPreset: 'CLOSER' | 'NORMAL' | 'OVERVIEW';
  graphicsQuality: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface SimulationState {
  /** Oyuncunun kariyere başladığı il (eski kayıtta merkez şehir seçilince atanır; Faz 5'te yeni kariyerde seçilir) */
  playerStartCityId?: import('./cities').CityId;
  /** Haritada seçili il (arayüz durumu; Faz 3'te kullanılır) */
  selectedMapCityId?: import('./cities').CityId;
  /** Şirket merkezinin bulunduğu il (eski kayıtta oyuncu seçer; yoksa merkez işareti çizilmez) */
  headquartersCityId?: import('./cities').CityId;
  /** Harita kamerası: pan/zoom (Faz 3'te kullanılır) */
  turkeyMapView?: import('./cities').TurkeyMapViewState;
  /** Eski kayıtların şehir geçişi durumu (engine/CityMigration.ts); alan yoksa geçiş gerekmiyor */
  cityMigration?: import('./cities').CityMigrationState;
  /** Şehir genişlemesi: kazanılan/kullanılan kilometre taşı açılış indirimleri (eski kayıtta yok = 0/0) */
  cityExpansion?: { milestonesEarned: number; milestonesUsed: number };
  /** Karar kartları (eski kayıtlarda yoktur; motor gerektiğinde oluşturur) */
  decisionEvents?: import('./decisions').DecisionEventsState;
  /** Servet vergisi kayıtları (eski kayıtlarda yoktur) */
  wealthTax?: { totalPaid: number; lastDay: number; lastAmount: number; lastBase: number };
  /** Prestij: yeni şehirde başlayınca taşınan kalıcı yıldızlar (engine/PrestigeEngine.ts; eski kayıtta yok) */
  prestige?: {
    stars: number;
    cities: number;
    bestNetWorth: number;
    /** Kazanılan toplam prestij puanı (yıldızlardan + haftalık hedeflerden); eski kayıtta yok = yıldız sayısı */
    pointsEarned?: number;
    /** Harcanan puanla alınan kalıcı avantajlar: avantaj kimliği → seviye */
    perks?: Record<string, number>;
  };
  /** Rekorlar (en kârlı gün; eski kayıtlarda yoktur) */
  records?: { bestDayGain: number; bestDay: number };
  /** Portföy yöneticisi (engine/AutoInvestEngine.ts; eski kayıtlarda yoktur) */
  autoInvest?: { hired: boolean; enabled: boolean; reserve: number; totalInvested: number };
  /** Gösteriş harcamaları (engine/LifestyleEngine.ts; eski kayıtlarda yoktur) */
  lifestyle?: { owned: string[]; spent: number };
  /** Başarımlar ve haftalık hedefler (engine/Achievements.ts; eski kayıtlarda yoktur) */
  achievements?: import('../engine/Achievements').AchievementsState;
  /** Eğitim bileti: Akademi'de bir dükkânın eğitimsiz çalışanlarını bedava eğitir (eski kayıtta yok = 0) */
  trainingTickets?: number;
  /** Dekorasyon parçaları: her biri dükkân müşterisine +%0,5 (en çok 10 parça); eski kayıtta yok = 0 */
  decorations?: number;
  /** Kariyer hedeflerinde ödülü alınanlar (engine/CareerGoals.ts; eski kayıtlarda yoktur) */
  careerGoals?: { claimed: string[]; totalRewards: number };
  /** Orta oyun kilometre taşı sayaçları ve kalıcı ödüller (engine/Milestones.ts; eski kayıtlarda yoktur) */
  milestones?: import('../engine/Milestones').MilestoneState;
  /** İlk oyun rehberinin durumu (engine/OnboardingRules.ts; eski kayıtta yoksa göçle üretilir) */
  onboarding?: import('../engine/OnboardingRules').OnboardingState;
  /** Olağanüstü olaylar (savaş, salgın…; eski kayıtlarda yoktur) */
  worldEvents?: import('./worldEvents').WorldEventState;
  /** Son biten günün raporu (gün sonu raporu; eski kayıtlarda yoktur) */
  lastDayReport?: DayReport;
  /** Denge sürümü: eski kayıtları yeni dengeye taşıyan göç bir kez çalışsın diye (yoksa 1 sayılır) */
  balanceVersion?: number;
  schemaVersion: number;
  seed: number;
  randomState: number;
  day: number;
  dateISO: string;
  currentGameMinute: number;
  currentGameHour: number;
  minutesIntoCurrentDay: number;
  totalElapsedGameMinutes: number;
  realMinutesPerGameDay: RealMinutesPerGameDayOption;
  /** Hızlı başlangıç (kariyerin başında kısa günler, engine/TempoRules.ts). Eski kayıtlarda yoktur → açık. */
  fastStartTempo?: boolean;
  timeScale: TimeScaleOption;
  isPaused: boolean;
  marketSession: MarketSession;
  lastRealTimestampISO: string;
  lastAutosaveTimestampISO: string;
  intradaySubstepBufferMinutes: number;
  intradayStepsProcessedToday: number;
  intradayMarketStepsCompletedToday: number;
  stage: SimulationStage;
  stageUnlocks: StageUnlockStatus;
  cash: number;
  shortTermDebt: number;
  longTermDebt: number;
  totalDebt: number;
  accruedDividendsReceivable: number;
  netWorth: number;
  portfolioValue: number;
  playerFinancials: PlayerFinancialState;
  totalDividendsEarned: number;
  totalSynergyEarned: number;
  marketIndex: number;
  marketIndexHistory: number[];
  netWorthHistory: number[];
  macro: MacroEconomyState;
  stocks: MarketStock[];
  portfolio: Record<string, PortfolioPosition>;
  pendingOrders: PendingOrder[];
  playerCompany: PlayerCompany | null;
  institutionalFunds: InstitutionalFund[];
  newsFeed: NewsEvent[];
  transactions: TransactionRecord[];
  transactionSequence: number;
  orderSequence?: number;
  controlledSubsidiaries: string[];
  dailyLogs: DailyLogEntry[];
  lastBatchSummary: BatchSimulationSummary | null;
  lastOfflineSummary: OfflineProgressSummary | null;
  lastOfflineProcessedTimestampISO?: string;
  lastOfflineSummaryDismissed?: boolean;
  lastIntegrityAudit: AccountingAuditResult;

  // v5 Merkezi Muhasebe, Banka/Kredi, Ayrı Hesaplar ve Teşhis Alanları
  personalCash?: number;
  investmentCash?: number;
  holdingCash?: number;
  centralLedger?: CentralLedgerState;
  activeLoans?: LoanContract[];
  collaterals?: CollateralItem[];
  loanSequence?: number;
  /**
   * Bireysel (şirketsiz) oyuncunun çektiği işletme/stok kredisinden gelen KISITLI nakit.
   * `cash` içinde durur ama yalnızca stok, kira, personel, dekorasyon, lojistik ve dükkân yükseltmesinde
   * kullanılabilir; hisse alımı, lüks harcama, şirkete/hesaplar arası para aktarımı için kullanılamaz.
   * Alan yoksa (eski kayıt) 0 sayılır. Her zaman `cash`ten büyük olamaz (WalletEngine korur).
   */
  businessLoanFund?: number;
  projectSequence?: number;
  lastSimulationTickId?: string;
  lastProcessedGameMinuteTotal?: number;
  lastProcessedDayClose?: number;
  lastFinancialIntegrityReport?: FinancialIntegrityAuditReport | null;

  // v6 İzometrik Tycoon Şehri Kalıcı Durumu
  cityState?: CitySavedState;

  // v7 Ticaret Evreni, Esnaf/Dükkânlar, Tedarik Zinciri, Depo ve Lojistik Durumu
  tradeState?: TradeUniverseState;
}


