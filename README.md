# Marinara Token Cost Receipt

Marinara Engine personal extension showing per-message token usage and estimated text API cost. Latest version: **v3.2.0**.

Supports official Marinara Engine 2.5.3 without Engine changes. Receipts use stored message usage first, with lazy 15-second per-chat caching and optional legacy fallbacks. Costs are estimates, not billing records.

## Installation

Install the personal extension package containing `manifest.json`, `presets.js`, `calculator.js`, and `extension.js`. The `manifest.json` preserves the required script load order (presets, standalone calculator, extension UI). `createTokenCostReceiptCalculator(definitions)` can be consumed independently of the UI; no Shell or Engine modification is required.

## Documentation

- [Korean setup guide](README-KO.md)
- [Pricing sources and billing limitations](PRICING-SOURCES.md)

Old version folders have been removed from the current tree; their contents are retained in Git history.

## Screenshots

![Receipt](Images/receipt-example.png)

![Presets](Images/cost-setting-preset.png)
