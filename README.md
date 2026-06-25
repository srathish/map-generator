# 🗺️ Mutual Action Plan (MAP) Generator

Generate a **Mutual Action Plan** — the shared buyer/seller timeline that gets a B2B deal from "interested" to "signed." Give it the deal and a target close date; it works **backward** to produce dated milestones (technical validation, security review, business case, procurement, sign-off) with **owners** and **success checks**.

Built with the [Claude API](https://docs.claude.com) (`claude-opus-4-8`) using structured outputs.

> Why this exists: deals slip because nobody agreed on the path to the finish line. A MAP is the SE/AE's tool for driving urgency and exposing hidden steps (security review, legal) early. This generates a realistic first draft you refine *with* the buyer.

---

## Quick start

```bash
git clone https://github.com/srathish/map-generator
cd map-generator
npm install
export ANTHROPIC_API_KEY=sk-ant-...

# Interactive:
node src/index.js

# Or with flags:
node src/index.js --product "Datadog" --prospect "Northwind Logistics" \
  --close 2026-09-30 --context "competing with New Relic; CTO needs a 30-day POV" > map.md
```

| Flag | Meaning |
|------|---------|
| `--product` | What you're selling |
| `--prospect` | The buyer |
| `--close` | Target close date (`YYYY-MM-DD`) |
| `--context` | (optional) deal context |

---

## What you get

```markdown
# Mutual Action Plan: Datadog × Northwind Logistics
**Objective:** Cut MTTR below 1 hour to avoid SLA penalties.
**Target close:** 2026-09-30

| Date | Phase | Milestone | Owner | Done when |
| 2026-07-08 | Technical validation | Kick off 30-day POV on real data | 🤝 joint | Sandbox live, data flowing |
| 2026-07-22 | Security | Complete security questionnaire | 🟦 vendor | Security team sign-off |
| 2026-08-19 | Business case | Present ROI to CTO | 🤝 joint | CTO approves budget |
| 2026-09-15 | Procurement | Legal + MSA review | 🟨 buyer | Contract redlined |
| 2026-09-29 | Sign-off | Final signature | 🟨 buyer | Deal closed |

## Risks
- ⚠️ **Security review is a hidden gate** — _Mitigation:_ start it in week 1, not at the end.
```

---

## How it's built

- [`src/map.js`](src/map.js) — the backward-planning prompt + JSON schema (milestones, owners, dates)
- [`src/index.js`](src/index.js) — CLI + Markdown rendering, milestones sorted by date

One dependency (`@anthropic-ai/sdk`).

## Roadmap

- Export to a shared Google Sheet / Notion the buyer can edit
- Status tracking (on track / at risk / done)
- Auto-reschedule downstream milestones when one slips
- Pull objective/context from a discovery-call analysis

## License

MIT
