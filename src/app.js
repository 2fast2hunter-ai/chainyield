import { calculateImpermanentLoss, calculateStakingTax } from "./engine.js";

let currentLang = "de";

const i18n = {
  de: {
    tagline: "100 % Offline DeFi IL- & Staking-Steuerrechner (§ 22 Nr. 3 EStG)",
    privacyPill: "🔒 100 % Lokal · Kein Upload",
    heroTitle: "Impermanent Loss & Staking-Steuer in Sekunden berechnen",
    heroSubtitle: "Prüfe, ob sich dein DeFi-Liquidity-Pool (50/50 oder 80/20) gegenüber HODL wirklich lohnt — und ob deine Staking- & Lending-Rewards unter der strengen 256-€-Freigrenze (§ 22 Nr. 3 EStG) bleiben.",
    presetEthUsdc: "Beispiel: ETH/USDC 2x (50/50)",
    presetBalancer: "Beispiel: 80/20 Pool (3x)",
    presetStakingCliff: "Beispiel: 256-€-Steuerklippe",
    tabIl: "Modul 1: DeFi Impermanent Loss & APY Break-Even",
    tabStaking: "Modul 2: Staking & Lending Steuer (§ 22 Nr. 3 EStG)",
    currencyLabel: "Währung",
    poolWeightLabel: "Pool-Gewichtung",
    depositLabel: "Eingesetztes Kapital",
    feeApyLabel: "Geschätzte Fee-APY (%)",
    daysLabel: "Haltedauer (Tage)",
    tokenAStartLabel: "Token A Startpreis",
    tokenAEndLabel: "Token A Ziel-/Aktuellpreis",
    tokenBStartLabel: "Token B Startpreis",
    tokenBEndLabel: "Token B Ziel-/Aktuellpreis",
    kpiHodl: "HODL-Wert",
    kpiLp: "LP-Wert (ohne Gebühren)",
    kpiIl: "Impermanent Loss",
    kpiFees: "Geschätzte Gebühren",
    kpiNet: "Netto vs. HODL (inkl. Fees)",
    kpiBreakEven: "Break-Even durch Fees",
    daysUnit: "Tage",
    neverText: "Nie (0 % APY)",
    alreadyEven: "Sofort (0 % IL)",
    ilPositiveNote: "Gebühren übersteigen den Impermanent Loss — LP schlägt HODL.",
    ilNegativeNote: "Impermanent Loss überwiegt aktuell gegenüber HODL.",
    stakingRewardsLabel: "Staking- / Lending-Erträge pro Jahr (€)",
    other22Label: "Sonstige § 22 Nr. 3 Einkünfte (€, optional)",
    expensesLabel: "Werbungskosten / Gas-Gebühren (€, optional)",
    taxRateLabel: "Persönlicher Grenzsteuersatz (%)",
    kpiNetIncome: "Relevante Einkünfte (§ 22 Nr. 3)",
    kpiStatus: "256-€-Freigrenze Status",
    kpiTax: "Geschätzte Steuerlast",
    kpiAfterTax: "Netto nach Steuern",
    statusFree: "Steuerfrei (< 256 €)",
    statusTaxable: "Voll steuerpflichtig (≥ 256 €)",
    headroomText: (v) => `Noch ${v} Puffer bis zur 256-€-Grenze.`,
    cliffWarning: "Achtung Freigrenze (kein Freibetrag!): Ab 256,00 € wird der gesamte Betrag steuerpflichtig — nicht nur der Teil darüber.",
    bmfTitle: "BMF-Klarstellung zur Haltefrist (Staking & Lending)",
    bmfText: "Nach den BMF-Schreiben zur ertragsteuerlichen Behandlung von Kryptowerten (10.05.2022 / aktualisiert 06.03.2025) verlängert Staking oder Lending die 1-jährige Spekulationsfrist des § 23 EStG für die eingesetzten Coins NICHT auf 10 Jahre. Die erhaltenen Rewards sind bei Zufluss zum Marktwert als sonstige Einkünfte (§ 22 Nr. 3 EStG) anzusetzen.",
    crossTitle: "Krypto-Verkäufe & § 23 EStG FIFO berechnen?",
    crossDesc: "Nutze unser kostenloses Schwester-Tool ChainFIFO (100 % Offline, 5 Börsen-Auto-Importer, 1-Jahres-Haltefrist & 1.000-€-Freigrenze).",
    crossBtn: "Zu ChainFIFO wechseln →",
    supportTitle: "Hat dir ChainYield Zeit oder teure Rechenfehler gespart?",
    supportDesc: "ChainYield ist 100 % kostenlos, ohne Account, ohne Tracking und ohne Werbung. Unterstütze die Weiterentwicklung direkt per USDC oder Bitcoin:",
    copyAddr: "Adresse kopieren",
    copied: "Kopiert ✓",
    disclaimer: "Hinweis: ChainYield ist ein kostenloses Rechenwerkzeug und ersetzt keine individuelle Steuer- oder Anlageberatung (§ 22 Nr. 3 EStG ohne Gewähr). Alle Berechnungen erfolgen 100 % lokal im Browser."
  },
  en: {
    tagline: "100% Offline DeFi IL & German Staking Tax Calculator (§ 22 Nr. 3 EStG)",
    privacyPill: "🔒 100% Local · Zero Upload",
    heroTitle: "Calculate Impermanent Loss & Staking Tax in Seconds",
    heroSubtitle: "Check if your DeFi Liquidity Pool (50/50 or 80/20) actually beats HODL — and verify whether your staking & lending rewards stay below Germany's strict €256 exemption limit (§ 22 Nr. 3 EStG).",
    presetEthUsdc: "Preset: ETH/USDC 2x (50/50)",
    presetBalancer: "Preset: 80/20 Pool (3x)",
    presetStakingCliff: "Preset: €256 Tax Cliff",
    tabIl: "Module 1: DeFi Impermanent Loss & APY Break-Even",
    tabStaking: "Module 2: Staking & Lending Tax (§ 22 Nr. 3 EStG)",
    currencyLabel: "Currency",
    poolWeightLabel: "Pool Weighting",
    depositLabel: "Initial Capital",
    feeApyLabel: "Estimated Fee APY (%)",
    daysLabel: "Holding Period (Days)",
    tokenAStartLabel: "Token A Start Price",
    tokenAEndLabel: "Token A Current/Target Price",
    tokenBStartLabel: "Token B Start Price",
    tokenBEndLabel: "Token B Current/Target Price",
    kpiHodl: "HODL Value",
    kpiLp: "LP Value (excl. Fees)",
    kpiIl: "Impermanent Loss",
    kpiFees: "Estimated Fees Earned",
    kpiNet: "Net vs. HODL (incl. Fees)",
    kpiBreakEven: "Fee Break-Even",
    daysUnit: "days",
    neverText: "Never (0% APY)",
    alreadyEven: "Immediate (0% IL)",
    ilPositiveNote: "Fee revenue outweighs Impermanent Loss — LP beats HODL.",
    ilNegativeNote: "Impermanent Loss currently outweighs earned fees vs. HODL.",
    stakingRewardsLabel: "Staking / Lending Rewards per Year (€)",
    other22Label: "Other § 22 Nr. 3 Income (€, optional)",
    expensesLabel: "Deductible Expenses / Gas Fees (€, optional)",
    taxRateLabel: "Personal Marginal Tax Rate (%)",
    kpiNetIncome: "Relevant Income (§ 22 Nr. 3)",
    kpiStatus: "€256 Exemption Limit Status",
    kpiTax: "Estimated Tax",
    kpiAfterTax: "Net After Tax",
    statusFree: "Tax-Free (< €256)",
    statusTaxable: "Fully Taxable (≥ €256)",
    headroomText: (v) => `${v} headroom left before crossing €256.`,
    cliffWarning: "Strict exemption limit (Freigrenze, not allowance!): At €256.00 or more, the ENTIRE amount becomes taxable — not just the excess.",
    bmfTitle: "German BMF Clarification on Holding Period",
    bmfText: "Under Germany's BMF guidance on crypto taxation (10 May 2022 / updated 6 March 2025), staking or lending does NOT extend the 1-year § 23 EStG holding period for the staked coins to 10 years. Rewards received are taxed at fair market value upon receipt under § 22 Nr. 3 EStG.",
    crossTitle: "Need § 23 EStG Crypto FIFO Tax Calculations?",
    crossDesc: "Try our free companion tool ChainFIFO (100% offline, 5 exchange CSV auto-importers, 1-year holding period & €1,000 limit).",
    crossBtn: "Open ChainFIFO →",
    supportTitle: "Did ChainYield save you time or costly DeFi mistakes?",
    supportDesc: "ChainYield is 100% free, no account, no tracking, no ads. Support ongoing development directly via USDC or Bitcoin:",
    copyAddr: "Copy Address",
    copied: "Copied ✓",
    disclaimer: "Disclaimer: ChainYield is a free calculation tool and does not constitute tax or investment advice. All calculations run 100% locally in your browser."
  }
};

function fmtMoney(amount, currency = "EUR") {
  const locale = currentLang === "de" ? "de-DE" : "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

function fmtPct(val) {
  const locale = currentLang === "de" ? "de-DE" : "en-US";
  const sign = val > 0 ? "+" : "";
  return sign + new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val) + " %";
}

function $(id) {
  return document.getElementById(id);
}

function updateIl() {
  const t = i18n[currentLang];
  const currency = $("ilCurrency").value;
  const errorBox = $("ilError");

  try {
    const res = calculateImpermanentLoss({
      priceAStart: $("priceAStart").value,
      priceAEnd: $("priceAEnd").value,
      priceBStart: $("priceBStart").value,
      priceBEnd: $("priceBEnd").value,
      weightA: Number($("poolWeight").value),
      depositFiat: $("depositFiat").value,
      feeApyPercent: $("feeApy").value,
      holdingDays: $("holdingDays").value
    });

    errorBox.classList.add("hidden");
    $("outHodl").textContent = fmtMoney(res.hodlValue, currency);
    $("outLp").textContent = fmtMoney(res.lpValue, currency);
    $("outIl").textContent = `${fmtPct(res.ilPercent)} (${fmtMoney(res.ilFiat, currency)})`;
    $("outIl").className = "kpi-value " + (res.ilFiat < 0 ? "text-bad" : "text-good");

    $("outFees").textContent = fmtMoney(res.feesFiat, currency);
    $("outNet").textContent = `${fmtMoney(res.netVsHodlFiat, currency)} (${fmtPct(res.netVsHodlPercent)})`;
    $("outNet").className = "kpi-value " + (res.netVsHodlFiat >= 0 ? "text-good" : "text-bad");

    if (res.breakEvenDays === null) {
      $("outBreakEven").textContent = t.neverText;
    } else if (res.breakEvenDays === 0) {
      $("outBreakEven").textContent = t.alreadyEven;
    } else {
      $("outBreakEven").textContent = `${res.breakEvenDays.toLocaleString(currentLang === "de" ? "de-DE" : "en-US")} ${t.daysUnit}`;
    }

    const banner = $("ilSummaryBanner");
    banner.textContent = res.netVsHodlFiat >= 0 ? t.ilPositiveNote : t.ilNegativeNote;
    banner.className = "status-banner " + (res.netVsHodlFiat >= 0 ? "banner-good" : "banner-warn");
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.classList.remove("hidden");
  }
}

function updateStaking() {
  const t = i18n[currentLang];
  const res = calculateStakingTax({
    stakingRewardsEur: $("stakingRewards").value,
    otherSection22Eur: $("otherSection22").value,
    expensesEur: $("stakingExpenses").value,
    marginalTaxRatePercent: $("taxRate").value
  });

  $("outNetIncome").textContent = fmtMoney(res.netIncomeEur, "EUR");
  $("outTaxStatus").textContent = res.isTaxFree ? t.statusFree : t.statusTaxable;
  $("outTaxStatus").className = "kpi-value " + (res.isTaxFree ? "text-good" : "text-bad");
  $("outTax").textContent = fmtMoney(res.estimatedTaxEur, "EUR");
  $("outTax").className = "kpi-value " + (res.estimatedTaxEur > 0 ? "text-bad" : "text-good");
  $("outAfterTax").textContent = fmtMoney(res.netAfterTaxEur, "EUR");

  const note = $("stakingBanner");
  if (res.isTaxFree) {
    note.textContent = t.headroomText(fmtMoney(res.remainingHeadroomEur, "EUR"));
    note.className = "status-banner banner-good";
  } else {
    note.textContent = t.cliffWarning;
    note.className = "status-banner banner-bad";
  }
}

function applyTranslations() {
  const t = i18n[currentLang];
  document.documentElement.lang = currentLang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (typeof t[key] === "string") el.textContent = t[key];
  });
  $("langToggle").textContent = currentLang === "de" ? "EN" : "DE";
  updateIl();
  updateStaking();
}

function bindEvents() {
  const ilInputs = ["ilCurrency", "poolWeight", "depositFiat", "feeApy", "holdingDays", "priceAStart", "priceAEnd", "priceBStart", "priceBEnd"];
  ilInputs.forEach((id) => $(id).addEventListener("input", updateIl));

  const stInputs = ["stakingRewards", "otherSection22", "stakingExpenses", "taxRate"];
  stInputs.forEach((id) => $(id).addEventListener("input", updateStaking));

  $("langToggle").addEventListener("click", () => {
    currentLang = currentLang === "de" ? "en" : "de";
    applyTranslations();
  });

  $("presetEthUsdc").addEventListener("click", () => {
    $("poolWeight").value = "0.5";
    $("depositFiat").value = "2500";
    $("feeApy").value = "24";
    $("holdingDays").value = "90";
    $("priceAStart").value = "2500";
    $("priceAEnd").value = "5000";
    $("priceBStart").value = "1";
    $("priceBEnd").value = "1";
    updateIl();
  });

  $("presetBalancer").addEventListener("click", () => {
    $("poolWeight").value = "0.8";
    $("depositFiat").value = "5000";
    $("feeApy").value = "18";
    $("holdingDays").value = "180";
    $("priceAStart").value = "100";
    $("priceAEnd").value = "300";
    $("priceBStart").value = "1";
    $("priceBEnd").value = "1";
    updateIl();
  });

  $("presetStakingCliff").addEventListener("click", () => {
    $("stakingRewards").value = "260";
    $("otherSection22").value = "0";
    $("stakingExpenses").value = "0";
    $("taxRate").value = "35";
    updateStaking();
    $("stakingSection").scrollIntoView({ behavior: "smooth" });
  });

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const addr = btn.getAttribute("data-copy");
      try {
        await navigator.clipboard.writeText(addr);
      } catch {
        const tmp = document.createElement("textarea");
        tmp.value = addr;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }
      btn.textContent = i18n[currentLang].copied;
      setTimeout(() => {
        btn.textContent = i18n[currentLang].copyAddr;
      }, 1800);
    });
  });
}

bindEvents();
applyTranslations();
