/**
 * Oyuncu girdisi taraması: her oyuncu eylemine bozuk sayılar (NaN, sonsuz, eksi, dev) gönderilir,
 * birkaç gün ilerletilir ve durumun bozulmadığı denetlenir.
 * 2026-12-01'de oyuncu fiyatı 99999… yapıp kasayı 10^36 TL'ye çıkardı; aynı tarama 23 benzer açık buldu
 * (engine/InputGuards.ts). Yeni bir eylem eklersen ACTIONS listesine de ekle.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { SimulationEngine } from '../../engine/SimulationEngine';
import { TradeAndShopEngine } from '../../engine/TradeAndShopEngine';
import { ACCOUNT_IDS } from '../../engine/CentralLedgerEngine';
import { RECIPE_CATALOG } from '../../data/tradeCatalog';
import { restockShops } from '../balance/restockBot';

const base = new SimulationEngine(20261201, 50_000_000);
base.chooseStartCity('ankara');
const shopId = base.openShop({ shopType: 'KAFE', cityId: 'ankara' }).shop!.shopId;
restockShops(base);
base.advanceDaysWithoutPlayerDecisions(1, true);
base.establishCompany('Test A.Ş.', 'TSTF', 'TEKNOLOJI', 5_000_000, { initialStaffCount: 40, initialCapacity: 100 });
base.advanceDaysWithoutPlayerDecisions(1, true);
const SNAP = base.serializeState();
const st0 = base.getState();
const resId = Object.keys(st0.tradeState!.shops[0].sellingPrices)[0];
const supplierId = TradeAndShopEngine.getSupplierOffers(st0, resId, st0.tradeState!.shops[0])[0].supplierId;
const ticker = st0.stocks.find((s) => s.ticker !== 'TSTF')!.ticker;
const recipeId = Object.keys(RECIPE_CATALOG)[0];
const fresh = () => SimulationEngine.deserializeState(SNAP);

const BAD = [NaN, Infinity, -1, 1e15];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Act = [string, (e: SimulationEngine, v: number) => unknown];
const ACTIONS: Act[] = [
  ['buyStock', (e, v) => e.buyStock(ticker, v)],
  ['sellStock', (e, v) => e.sellStock(ticker, v)],
  ['placeOrder.shares', (e, v) => e.placeOrder({ ticker, orderType: 'LIMIT_BUY', requestedShares: v, limitPrice: 10 })],
  ['placeOrder.limit', (e, v) => e.placeOrder({ ticker, orderType: 'LIMIT_SELL', requestedShares: 10, limitPrice: v })],
  ['transferCapitalToCompany', (e, v) => e.transferCapitalToCompany(v)],
  ['co.staff', (e, v) => e.configureCompanyOperations({ targetStaffCount: v })],
  ['co.capacity', (e, v) => e.configureCompanyOperations({ targetProductionCapacity: v })],
  ['co.rd', (e, v) => e.configureCompanyOperations({ dailyRdBudget: v })],
  ['co.marketing', (e, v) => e.configureCompanyOperations({ dailyMarketingBudget: v })],
  ['co.borrow', (e, v) => e.configureCompanyOperations({ borrowLoanAmount: v })],
  ['co.price', (e, v) => e.configureCompanyOperations({ unitSalePrice: v })],
  ['co.plan', (e, v) => e.configureCompanyOperations({ plannedProductionUnits: v })],
  ['moneyTransfer', (e, v) => e.executeMoneyTransfer({ sourceAccountId: ACCOUNT_IDS.PLAYER_PERSONAL, destinationAccountId: ACCOUNT_IDS.PLAYER_INVESTMENT, amount: v, category: 'PERSONAL_TO_INVESTMENT', description: 'tarama' })],
  ['loan.principal', (e, v) => e.takeOutBankLoan({ loanType: 'WORKING_CAPITAL', principal: v })],
  ['loan.term', (e, v) => e.takeOutBankLoan({ loanType: 'WORKING_CAPITAL', principal: 100_000, termInGameDays: v })],
  ['invest.custom', (e, v) => e.startCompanyInvestmentProject({ packageType: 'CUSTOM_TARGET', customCapacityGain: v })],
  ['liquidate.units', (e, v) => e.liquidateCompanyInventory(v, 0.2)],
  ['liquidate.discount', (e, v) => e.liquidateCompanyInventory(10, v)],
  ['takeover.pct', (e, v) => e.executeHostileTakeover(ticker, { targetOwnershipPct: v })],
  ['openShop.float', (e, v) => e.openShop({ shopType: 'BUFE', cityId: 'ankara', initialCashFloat: v })],
  ['secondHand.units', (e, v) => e.sellStockSecondHand(shopId, resId, v)],
  ['shopCash.toShop', (e, v) => e.transferBetweenPersonalAndShopCash({ shopId, direction: 'TO_SHOP', amount: v })],
  ['shopCash.fromShop', (e, v) => e.transferBetweenPersonalAndShopCash({ shopId, direction: 'FROM_SHOP', amount: v })],
  ['shop.staffDelta', (e, v) => e.configureShopParameters({ shopId, staffDelta: v })],
  ['shop.targetStaff', (e, v) => e.configureShopParameters({ shopId, targetStaffCount: v })],
  ['shop.priceMult', (e, v) => e.configureShopParameters({ shopId, priceMultipliers: { [resId]: v } })],
  ['shop.newPrice', (e, v) => e.configureShopParameters({ shopId, resourceIdForPrice: resId, newSellingPrice: v })],
  ['procure.qty', (e, v) => e.placeProcurementOrder({ supplierId, resourceId: resId, quantity: v, destinationType: 'SHOP', destinationId: shopId, paymentTermType: 'CREDIT' })],
  ['contract.daily', (e, v) => e.createPurchaseContract({ supplierId, resourceId: resId, dailyQuantity: v, durationDays: 10, destinationType: 'SHOP', destinationId: shopId })],
  ['contract.duration', (e, v) => e.createPurchaseContract({ supplierId, resourceId: resId, dailyQuantity: 5, durationDays: v, destinationType: 'SHOP', destinationId: shopId })],
  ['recipe.batches', (e, v) => e.executeRecipeProduction({ recipeId, batchesCount: v })],
];

function nonFinitePaths(o: unknown, path = '', out: string[] = [], depth = 0): string[] {
  if (out.length >= 3 || depth > 9) return out;
  if (typeof o === 'number') {
    if (!Number.isFinite(o)) out.push(`${path}=${o}`);
  } else if (o && typeof o === 'object') {
    for (const [k, v] of Object.entries(o)) nonFinitePaths(v, `${path}.${k}`, out, depth + 1);
  }
  return out;
}
const liquid = (e: SimulationEngine) => {
  const s = e.getState();
  return s.cash + (s.tradeState?.shops ?? []).reduce((a, x) => a + x.cashAccountBalance, 0) + (s.playerCompany?.financials.cash ?? 0);
};

const ref = fresh();
ref.advanceDaysWithoutPlayerDecisions(3, true);
const REF_LIQUID = liquid(ref);

test('Bozuk oyuncu girdisi durumu bozmaz: NaN/sonsuz yok, para patlamaz, muhasebe denetimi temiz', () => {
  const problems: string[] = [];
  for (const [name, act] of ACTIONS) {
    for (const v of BAD) {
      const e = fresh();
      try {
        act(e, v);
        e.advanceDaysWithoutPlayerDecisions(3, true);
      } catch (err) {
        problems.push(`${name}(${v}): hata ${(err as Error).message}`);
        continue;
      }
      const s = e.getState();
      const bad = nonFinitePaths(s);
      if (bad.length) problems.push(`${name}(${v}): ${bad.join(', ')}`);
      if (liquid(e) > REF_LIQUID * 3) problems.push(`${name}(${v}): para patladı ${liquid(e).toExponential(2)}`);
      if (s.lastIntegrityAudit && s.lastIntegrityAudit.valid === false) problems.push(`${name}(${v}): muhasebe denetimi bozuk`);
    }
  }
  assert.deepEqual(problems, []);
});

test('Eski denetimsiz şirket kredisi yolu kapalı', () => {
  const e = fresh();
  const before = e.getState().playerCompany!.financials.cash;
  const res = e.configureCompanyOperations({ borrowLoanAmount: 1_000_000_000 });
  assert.equal(res.success, false);
  assert.equal(e.getState().playerCompany!.financials.cash, before);
});

test('Dükkân fiyatı adil fiyatın 2 katını aşamaz (motor sınırı)', () => {
  const e = fresh();
  e.configureShopParameters({ shopId, resourceIdForPrice: resId, newSellingPrice: 1e11 });
  const p1 = e.getState().tradeState!.shops[0].sellingPrices[resId];
  e.configureShopParameters({ shopId, priceMultipliers: { [resId]: 1000 } });
  const p2 = e.getState().tradeState!.shops[0].sellingPrices[resId];
  assert.equal(p1, p2);
  assert.ok(p1 < 10_000, `fiyat ${p1}`);
});
