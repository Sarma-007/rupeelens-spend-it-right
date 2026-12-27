# RupeeLens | Spend It Right

**A campaign budget planner that gives every recommendation a risk receipt.**

RupeeLens responds to the EnCode 2027 / Live2.ai “Spend It Right” brief. Three review agents—Trend Scout, Influencer Intel and Campaign Auditor—feed a constrained portfolio planner. The planner shows a forecast range and evidence trail, leaves budget uncommitted when the marginal signal is weak, and requires a human to approve any contract or spend.

## Links

- Repository: https://github.com/Sarma-007/rupeelens-spend-it-right
- Live prototype: https://sarma-007.github.io/rupeelens-spend-it-right/
- Pitch PDF: [RupeeLens_pitch.pdf](RupeeLens_pitch.pdf)
- Editable deck: [RupeeLens_pitch.pptx](RupeeLens_pitch.pptx)
- Two-minute demo: [RupeeLens_demo.mp4](RupeeLens_demo.mp4)
- Structured source project: [RupeeLens_source.zip](RupeeLens_source.zip)

The root files power the GitHub Pages prototype. The structured archive contains the complete project folders, synthetic data generator, model pipeline, PDF and editable deck.

## Data and limits

All demo creator rows and metrics are synthetic. They are not a public-data benchmark and do not satisfy the brief's public-data requirement. The forecasts show code behavior only, not real campaign performance. The prototype uses deterministic explanation text rather than a live LLM call. Views are a proxy, not conversions or causal ROI. See the source archive's `data/DATA_CARD.md` and README for assumptions and implementation limits.

**Merits:** visible uncertainty, budget and per-creator caps, multiple review agents, an audit trail, and a lower entry cost for small Indian brands.

**Demerits:** data access can change, regional data can be sparse or biased, views are not sales, and human review remains necessary.
