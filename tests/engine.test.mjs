import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateImpermanentLoss,
  calculateStakingTax,
  SECTION_22_EXEMPTION_LIMIT_EUR
} from "../src/engine.js";

test("50/50 pool: identical price ratio yields 0% IL and 0 break-even days", () => {
  const res = calculateImpermanentLoss({
    priceAStart: 2000,
    priceAEnd: 4000,
    priceBStart: 1,
    priceBEnd: 2,
    weightA: 0.5,
    depositFiat: 1000,
    feeApyPercent: 15,
    holdingDays: 30
  });
  assert.equal(res.ilPercent, 0);
  assert.equal(res.ilFiat, 0);
  assert.equal(res.hodlValue, 2000);
  assert.equal(res.lpValue, 2000);
  assert.equal(res.breakEvenDays, 0);
});

test("50/50 pool: 2x Token A vs stablecoin yields classic -5.72% IL", () => {
  const res = calculateImpermanentLoss({
    priceAStart: 100,
    priceAEnd: 200,
    priceBStart: 1,
    priceBEnd: 1,
    weightA: 0.5,
    depositFiat: 1000,
    feeApyPercent: 20,
    holdingDays: 90
  });
  assert.equal(res.hodlValue, 1500);
  assert.equal(res.lpValue, 1414.21);
  assert.equal(res.ilPercent, -5.72);
  assert.equal(res.ilFiat, -85.79);
  assert.ok(res.feesFiat > 69 && res.feesFiat < 70);
  assert.ok(res.breakEvenDays > 110 && res.breakEvenDays < 112);
});

test("50/50 pool: 4x Token A vs stablecoin yields -20.00% IL", () => {
  const res = calculateImpermanentLoss({
    priceAStart: 10,
    priceAEnd: 40,
    priceBStart: 1,
    priceBEnd: 1,
    weightA: 0.5,
    depositFiat: 1000,
    feeApyPercent: 0,
    holdingDays: 30
  });
  assert.equal(res.hodlValue, 2500);
  assert.equal(res.lpValue, 2000);
  assert.equal(res.ilPercent, -20);
  assert.equal(res.ilFiat, -500);
  assert.equal(res.breakEvenDays, null);
});

test("80/20 weighted pool: 2x Token A yields significantly lower IL (-3.27%) than 50/50", () => {
  const res = calculateImpermanentLoss({
    priceAStart: 100,
    priceAEnd: 200,
    priceBStart: 1,
    priceBEnd: 1,
    weightA: 0.8,
    depositFiat: 1000,
    feeApyPercent: 25,
    holdingDays: 60
  });
  assert.equal(res.hodlValue, 1800);
  assert.equal(res.lpValue, 1741.1);
  assert.equal(res.ilPercent, -3.27);
  assert.equal(res.ilFiat, -58.9);
  assert.ok(res.feesFiat > 71 && res.feesFiat < 72);
  assert.ok(res.netVsHodlFiat > 12); // Fees beat IL after 60 days
  assert.ok(res.breakEvenDays > 49 && res.breakEvenDays < 50);
});

test("IL calculator rejects non-positive prices or invalid weights", () => {
  assert.throws(() =>
    calculateImpermanentLoss({ priceAStart: 0, priceAEnd: 10, priceBStart: 1, priceBEnd: 1 })
  );
  assert.throws(() =>
    calculateImpermanentLoss({ priceAStart: 10, priceAEnd: -5, priceBStart: 1, priceBEnd: 1 })
  );
  assert.throws(() =>
    calculateImpermanentLoss({ priceAStart: 10, priceAEnd: 20, priceBStart: 1, priceBEnd: 1, weightA: 1 })
  );
});

test("§ 22 Nr. 3 EStG: 255.99 € is completely tax-free (strict Freigrenze)", () => {
  assert.equal(SECTION_22_EXEMPTION_LIMIT_EUR, 256);
  const res = calculateStakingTax({
    stakingRewardsEur: 255.99,
    otherSection22Eur: 0,
    expensesEur: 0,
    marginalTaxRatePercent: 42
  });
  assert.equal(res.isTaxFree, true);
  assert.equal(res.taxableAmountEur, 0);
  assert.equal(res.estimatedTaxEur, 0);
  assert.equal(res.netAfterTaxEur, 255.99);
  assert.equal(res.remainingHeadroomEur, 0.01);
});

test("§ 22 Nr. 3 EStG: 256.00 € triggers full taxation on entire amount", () => {
  const res = calculateStakingTax({
    stakingRewardsEur: 256,
    otherSection22Eur: 0,
    expensesEur: 0,
    marginalTaxRatePercent: 35
  });
  assert.equal(res.isTaxFree, false);
  assert.equal(res.taxableAmountEur, 256);
  assert.equal(res.estimatedTaxEur, 89.6);
  assert.equal(res.netAfterTaxEur, 166.4);
  assert.equal(res.remainingHeadroomEur, 0);
});

test("§ 22 Nr. 3 EStG: other income pushes over 256 €, expenses can bring back under 256 €", () => {
  const over = calculateStakingTax({
    stakingRewardsEur: 200,
    otherSection22Eur: 60,
    expensesEur: 0,
    marginalTaxRatePercent: 30
  });
  assert.equal(over.isTaxFree, false);
  assert.equal(over.taxableAmountEur, 260);
  assert.equal(over.estimatedTaxEur, 78);

  const under = calculateStakingTax({
    stakingRewardsEur: 200,
    otherSection22Eur: 60,
    expensesEur: 10,
    marginalTaxRatePercent: 30
  });
  assert.equal(under.isTaxFree, true);
  assert.equal(under.netIncomeEur, 250);
  assert.equal(under.estimatedTaxEur, 0);
  assert.equal(under.remainingHeadroomEur, 6);
});

test("§ 22 Nr. 3 EStG: handles 0 € and clamps negative inputs safely", () => {
  const res = calculateStakingTax({
    stakingRewardsEur: -50,
    otherSection22Eur: 0,
    expensesEur: 100,
    marginalTaxRatePercent: 45
  });
  assert.equal(res.grossIncomeEur, 0);
  assert.equal(res.netIncomeEur, 0);
  assert.equal(res.isTaxFree, true);
  assert.equal(res.estimatedTaxEur, 0);
  assert.equal(res.remainingHeadroomEur, 256);
});
