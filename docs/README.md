# Docs

- [How to adopt in a week](adopt-in-a-week.md)
- Gate guides: what to produce and who signs
  - [G1 Intake](g1-intake.md)
  - [G2 Design](g2-design.md)
  - [G3 Offline ready](g3-offline-ready.md)
  - [G4 Pilot](g4-pilot.md)
  - [OP Operate](op-operate.md)
  - [RT Retire](rt-retire.md)

## Roles used in every guide

| Role | Who it usually is | What they answer for |
|---|---|---|
| Business owner | The leader whose number the agent is meant to move (operations, sales, finance) | Value, thresholds, go or stop decisions, waivers |
| Build owner | The team that builds or configures the agent, or owns the vendor relationship | Evidence for technical controls, runbooks, kill switch |
| Risk approver | Security, risk or compliance lead with authority to accept risk | Risk tier, design sign-off, waivers, recertification |
| Finance | Whoever validates baselines in your company | KPI baseline method and measured lift |

A waiver needs the business owner and the risk approver, and they must be two different people. The CLI enforces that.

## How much sign-off each tier needs

The record's `risk.tier` (1 low, 3 high) sets how heavy each gate is. A suggested default:

| Tier | Typical agent | Gate sign-off |
|---|---|---|
| 1 | Suggests only, internal, reversible (for example, opens pull requests a person merges) | Build owner prepares, business owner signs; risk approver reviews the register monthly |
| 2 | Acts with approval, or touches personal or financial data | Business owner and risk approver sign G2, G3 and G4 |
| 3 | Customer-facing, acts alone on some intents, or touches payment or voice data | As tier 2, plus security signs the G2 design and the G3 red-team result |

The gates are the same for every tier. Only who signs changes, and how deep the evidence goes.
