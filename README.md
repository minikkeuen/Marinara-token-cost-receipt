# Marinara Token Cost Receipt

[한국어 사용법](README-KO.md) · [Changelog](CHANGELOG.md) · [Illustrated guide (한국어)](https://minikkeuen.github.io/Marinara-token-cost-receipt/)

View per-message token usage and estimated text API costs in Marinara. **v3.2.4 · compatible with official Marinara Engine v2.5.3**, without Engine modifications.

## 1. Install

1. Prepare the shared extension ZIP or a folder containing `manifest.json`, `presets.js`, `calculator.js` and `extension.js`.
2. If third-party imports are disabled, follow the [official import guide](https://github.com/Pasta-Devs/Marinara-Engine/blob/v2.5.3/docs/extending/personal-extensions.md#allow-third-party-imports).
3. Open **Settings → Addons → External Extensions** and import the ZIP or folder.
4. Review the code and requested **Full page access** permission. Choose **Review and Run** only if you trust that exact version.

## 2. Open a receipt

Click the receipt icon below an AI message in either RP or conversation mode.

**RP mode**

![RP receipt icon](Images/receipt-icon-3.png)

**Conversation mode**

![Conversation receipt icon](Images/receipt-icon-3-convo.png)

The receipt shows regular input, cache reads, cache writes, output (including supported reasoning usage), total estimated cost and the estimated KRW equivalent at the current exchange rate.

![Message receipt example](Images/receipt-example.png)

Saved model rates take precedence, including unambiguous legacy rates. Otherwise a matching official Standard API preset is applied automatically by model name, regardless of provider or requested service tier. This is a reference estimate for intermediary or discounted routes. Only models without a known applicable price show `—`.

## 3. Set model rates

No manual setup is needed if the automatic preset matches your billing arrangement. For OpenRouter, custom proxies or other pricing arrangements, use the actual provider's rates.

1. Expand **Model rate settings (per 1M tokens)** in the receipt (이 모델 단가 설정).
2. Choose a preset and load its values (값 불러오기), or enter rates manually.

![Model price presets](Images/cost-setting-preset.png)

3. Check rates per **one million tokens**, the currency (USD/CNY), and how cache tokens are included in reported input.
4. Where supported, select the cache-write TTL that matches your actual connection (Claude/Kimi 5m/1h; OpenAI 30m/12h, with 12h for Responses). Automatic OpenAI estimates default to 30m; actual retention is not available from Engine metadata. This does not change Engine cache settings.
5. Save and recalculate (저장·재계산).

![Model price settings](Images/cost-setting.png)

Loading and saving an unchanged matching official preset follows the message-date rate automatically; editing the rate fields saves a fixed custom rate. Existing unmarked profiles that exactly match all rate fields, currency and adjustment of a known dated model preset are interpreted as automatic, without rewriting storage. Other saved rates stay fixed. To keep an identical official rate fixed, edit a rate field before saving; to restore automatic pricing, load the matching preset again and save. Exact provider/model rates win; unambiguous legacy model-inferred or unknown-provider rates can be reused without rewriting storage. Conflicting legacy rates fall back to the official model preset instead of choosing arbitrarily. Saved rates for suffixed aliases such as `-flex` remain separate from the base model.

| Input adjustment | When to use |
| --- | --- |
| No subtraction | Reported input excludes cache reads and writes (e.g. direct Anthropic API) |
| Subtract cache reads | Reported input includes cached reads |
| Subtract cache reads and writes | Reported input includes both |

Built-in direct API presets include the corresponding adjustment. Check the actual provider's usage and pricing for intermediary services.

## 4. Lookup and exchange-rate settings

Open the gear button in the receipt to configure lookup sources. The question-mark button opens in-app help.

![Lookup settings example](Images/lookup-setting.png)

| Setting | Default |
| --- | --- |
| Prefer stored usage | On |
| RP screen fallback | On |
| RP Peek Prompt fallback | Off |
| Conversation Peek Prompt fallback | On |

Keep the defaults for ordinary use. To use the RP screen fallback, enable model-name and token-usage display in Marinara.

![Engine token display settings](Images/show-token-setting.png)

After regeneration or a swipe change, usage may temporarily be unavailable. Reopen the receipt after the cache window expires.

Stored exchange rates are reused. The extension refreshes missing or expired rates on startup and when needed after saving rates (six-hour freshness window). You can also refresh them manually in the receipt settings.

> Existing screenshots illustrate the workflow; some labels, options and displayed prices differ in v3.2.4. See the [Korean guide](README-KO.md) for exact UI labels.

## Features and billing limitations

- Uses saved message `generationInfo` first, with click-triggered per-chat caching for 15 seconds, shared in-flight requests and cached failures. No usage polling or fetches triggered solely by DOM changes.
- Optional Peek Prompt fallback attempts at most once per message per cache window. It downloads stored prompt data but does not make a new AI request.
- Supports known historical preset rates, direct DeepSeek peak/off-peak pricing, cache and reasoning tokens, and long-context tiers.
- Supplements RP message dates and times using fetched metadata; conversation timestamps are unchanged.
- Stored provider identity does not guarantee the actual upstream billing route. Screen-only data cannot establish the provider or reasoning usage.
- Multi-request usage may be estimated at base rates when per-request tier information is unavailable. Alternate swipe generation timestamps may differ from the original message timestamp.
- Separate Flex/Batch/Vertex pricing, cache storage time, tool/image/audio charges, failed and deleted calls are not tracked as a complete billing ledger.

All displayed costs are estimates, not provider invoices. KRW conversions use current exchange rates.

## References

- [Pricing sources and calculation limitations](PRICING-SOURCES.md)
- [Version history](CHANGELOG.md)

Developer note: script load order is `presets.js` → `calculator.js` → `extension.js`. The standalone `createTokenCostReceiptCalculator(definitions)` factory does not require UI, network access or storage.
