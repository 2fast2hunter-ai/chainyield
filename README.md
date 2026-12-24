# ChainYield — 100 % Offline DeFi Impermanent-Loss & Staking-Steuerrechner (§ 22 Nr. 3 EStG)

Kostenloses, rein clientseitiges Web-Tool ohne Backend, ohne Build-Step und ohne Tracking:

1. **Modul 1 — DeFi LP Impermanent Loss & APY Break-Even:**
   - Unterstützt **50/50** (Uniswap V2) und **80/20** (Balancer Weighted) Pools
   - Berechnet HODL-Wert, LP-Wert, Impermanent Loss (% und EUR/USD), geschätzte Gebühren-Einnahmen, Netto-Ergebnis vs. HODL und Break-Even-Tage
2. **Modul 2 — Staking & Lending Steuerrechner (§ 22 Nr. 3 EStG):**
   - Prüft die strikte deutsche **256-€-Freigrenze** (< 256,00 € steuerfrei, ab 256,00 € voller Betrag steuerpflichtig)
   - Berücksichtigt sonstige § 22 Nr. 3 Einkünfte, Werbungskosten und persönlichen Grenzsteuersatz
   - Inklusive BMF-Klarstellung zur 1-jährigen Haltefrist

## Tests ausführen

```bash
npm test
```

## Schwester-Tool
- **ChainFIFO** (100 % Offline Krypto-FIFO-Steuerrechner nach § 23 EStG): https://2fast2hunter-ai.github.io/chainfifo/
