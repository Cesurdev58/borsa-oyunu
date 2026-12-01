import test from 'node:test';
import assert from 'node:assert/strict';
import { SimulationEngine } from '../../engine/SimulationEngine';
import { SECTOR_CONFIGS } from '../../data/sectors';
import { maxCompanySalePrice } from '../../data/gameBalance';

// Oyuncu 2026-12-01'de fiyatı 99999… yazıp şirket kasasını 10^36 TL'ye çıkardı.
test('Şirket satış fiyatı sektör fiyatının 3 katıyla sınırlıdır', () => {
  const eng = new SimulationEngine(20261201, 2_500_000);
  eng.establishCompany('Test A.Ş.', 'TSTP', 'TEKNOLOJI', 2_000_000, {
    initialStaffCount: 40,
    initialCapacity: 100,
  });
  const cap = maxCompanySalePrice(SECTOR_CONFIGS.TEKNOLOJI.unitPrice);
  // 1 trilyonun üstü girdi bekçisinde reddedilir, fiyat değişmez
  const before = eng.getState().playerCompany!.operations!.salePrice;
  const huge = eng.configureCompanyOperations({ unitSalePrice: 99_999_999_999_999 });
  assert.equal(huge.success, false);
  assert.equal(eng.getState().playerCompany!.operations!.salePrice, before);
  // Uçuk ama sınır içindeki fiyat tavana çekilir
  const res = eng.configureCompanyOperations({ unitSalePrice: 50_000_000 });
  assert.equal(res.success, true, res.message);
  const pc = eng.getState().playerCompany!;
  assert.equal(pc.operations!.salePrice, cap);
  assert.equal(pc.financials.unitSellingPrice, cap);
  assert.match(res.message, /en çok/);
});

test('Uçuk fiyatla kasa patlamaz; eski kayıttaki uçuk fiyat da tavana çekilir', () => {
  const eng = new SimulationEngine(20261201, 2_500_000);
  eng.establishCompany('Test A.Ş.', 'TSTQ', 'TEKNOLOJI', 2_000_000, {
    initialStaffCount: 40,
    initialCapacity: 100,
  });
  const pc = eng.getState().playerCompany!;
  // Eski kayıtta kalmış uçuk fiyatı taklit et (doğrudan yaz)
  pc.operations!.salePrice = 99_999_999_999_999;
  pc.financials.unitSellingPrice = 99_999_999_999_999;
  eng.advanceDaysWithoutPlayerDecisions(30, true);
  const after = eng.getState().playerCompany!;
  assert.ok(after.operations!.salePrice <= maxCompanySalePrice(SECTOR_CONFIGS.TEKNOLOJI.unitPrice));
  assert.ok(after.financials.cash < 50_000_000, `kasa ${after.financials.cash}`);
});
