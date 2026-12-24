/**
 * ChainYield Core Calculation Engine (100% client-side, zero dependencies)
 * - Module 1: DeFi LP Impermanent Loss (50/50 & 80/20 weighted constant-mean) + Fee APY & Break-Even
 * - Module 2: German Crypto Staking & Lending Tax Calculator (§ 22 Nr. 3 EStG, 256 € Freigrenze)
 */

export const SECTION_22_EXEMPTION_LIMIT_EUR = 256;

export function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function round4(value) {
  return Math.round((Number(value) + Number.EPSILON) * 10000) / 10000;
}

/**
 * Calculate Impermanent Loss, Fee Income, Net vs HODL and Break-Even Days
 * for a 2-token weighted constant-mean liquidity pool (e.g. 50/50 or 80/20).
 */
export function calculateImpermanentLoss({
  priceAStart,
  priceAEnd,
  priceBStart,
  priceBEnd,
  weightA = 0.5,
  depositFiat = 1000,
  feeApyPercent = 0,
  holdingDays = 30
}) {
  const pA0 = Number(priceAStart);
  const pA1 = Number(priceAEnd);
  const pB0 = Number(priceBStart);
  const pB1 = Number(priceBEnd);
  const wA = Number(weightA);
  const wB = 1 - wA;
  const deposit = Math.max(0, Number(depositFiat) || 0);
  const apy = Math.max(0, Number(feeApyPercent) || 0);
  const days = Math.max(0, Number(holdingDays) || 0);

  if (!(pA0 > 0 && pA1 > 0 && pB0 > 0 && pB1 > 0)) {
    throw new Error("All token prices must be positive numbers.");
  }
  if (!(wA > 0 && wA < 1)) {
    throw new Error("weightA must be strictly between 0 and 1 (e.g. 0.5 or 0.8).");
  }

  const ratioA = pA1 / pA0;
  const ratioB = pB1 / pB0;

  // HODL portfolio multiplier: wA * (pA1/pA0) + wB * (pB1/pB0)
  const hodlMultiplier = wA * ratioA + wB * ratioB;
  // Constant-mean LP multiplier (without fees): (pA1/pA0)^wA * (pB1/pB0)^wB
  const lpMultiplier = Math.pow(ratioA, wA) * Math.pow(ratioB, wB);

  const hodlValue = deposit * hodlMultiplier;
  const lpValue = deposit * lpMultiplier;

  // IL ratio is always <= 0 (0 when ratioA === ratioB)
  const rawIlRatio = lpMultiplier / hodlMultiplier - 1;
  const ilRatio = Math.abs(rawIlRatio) < 1e-12 ? 0 : rawIlRatio;
  const ilPercent = ilRatio * 100;
  const ilFiat = lpValue - hodlValue;

  // Estimated LP fee revenue over holding period
  const dailyFeeRate = (apy / 100) / 365;
  const dailyFeesFiat = lpValue * dailyFeeRate;
  const feesFiat = dailyFeesFiat * days;

  const lpTotalWithFees = lpValue + feesFiat;
  const netVsHodlFiat = lpTotalWithFees - hodlValue;
  const netVsHodlPercent = hodlValue > 0 ? (netVsHodlFiat / hodlValue) * 100 : 0;

  // Break-even days needed for fees to offset Impermanent Loss
  let breakEvenDays = 0;
  const ilLossAbs = Math.max(0, -ilFiat);
  if (ilLossAbs < 1e-9) {
    breakEvenDays = 0;
  } else if (dailyFeesFiat > 0) {
    breakEvenDays = ilLossAbs / dailyFeesFiat;
  } else {
    breakEvenDays = null; // Never breaks even at 0% APY
  }

  return {
    weightA: wA,
    weightB: round4(wB),
    ratioA: round4(ratioA),
    ratioB: round4(ratioB),
    depositFiat: round2(deposit),
    hodlValue: round2(hodlValue),
    lpValue: round2(lpValue),
    ilPercent: round2(ilPercent),
    ilFiat: round2(ilFiat),
    feesFiat: round2(feesFiat),
    lpTotalWithFees: round2(lpTotalWithFees),
    netVsHodlFiat: round2(netVsHodlFiat),
    netVsHodlPercent: round2(netVsHodlPercent),
    breakEvenDays: breakEvenDays === null ? null : round2(breakEvenDays)
  };
}

/**
 * Calculate German Staking & Lending Tax under § 22 Nr. 3 EStG.
 * Strict Freigrenze: < 256.00 € is 100% tax-free; >= 256.00 € makes the FULL amount taxable.
 */
export function calculateStakingTax({
  stakingRewardsEur = 0,
  otherSection22Eur = 0,
  expensesEur = 0,
  marginalTaxRatePercent = 35
}) {
  const staking = Math.max(0, Number(stakingRewardsEur) || 0);
  const other = Math.max(0, Number(otherSection22Eur) || 0);
  const expenses = Math.max(0, Number(expensesEur) || 0);
  const taxRate = Math.min(100, Math.max(0, Number(marginalTaxRatePercent) || 0));

  const grossIncomeEur = round2(staking + other);
  const netIncomeEur = round2(Math.max(0, grossIncomeEur - expenses));

  const isTaxFree = netIncomeEur < SECTION_22_EXEMPTION_LIMIT_EUR;
  const taxableAmountEur = isTaxFree ? 0 : netIncomeEur;
  const estimatedTaxEur = isTaxFree ? 0 : round2(taxableAmountEur * (taxRate / 100));
  const netAfterTaxEur = round2(netIncomeEur - estimatedTaxEur);
  const effectiveTaxRatePercent = netIncomeEur > 0 ? round2((estimatedTaxEur / netIncomeEur) * 100) : 0;
  const remainingHeadroomEur = isTaxFree
    ? round2(Math.max(0, SECTION_22_EXEMPTION_LIMIT_EUR - netIncomeEur))
    : 0;

  return {
    grossIncomeEur,
    expensesEur: round2(expenses),
    netIncomeEur,
    exemptionLimitEur: SECTION_22_EXEMPTION_LIMIT_EUR,
    isTaxFree,
    taxableAmountEur,
    marginalTaxRatePercent: round2(taxRate),
    estimatedTaxEur,
    netAfterTaxEur,
    effectiveTaxRatePercent,
    remainingHeadroomEur
  };
}
