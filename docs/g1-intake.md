# G1 Intake

**Passed before** any design work starts. **Unlocks** lifecycle state `design`.

The point of G1 is to stop work on agents nobody owns and nobody can measure. Most failed agent projects fail here, quietly: no accountable owner, no baseline, no date on which anyone will decide to stop.

## What to produce

| Control | Produce | Where it lives |
|---|---|---|
| G1.1 | An Agent Record with `id`, `name`, `version`, `channels`, `source` | The record |
| G1.2 | Named business owner with the KPI they answer for, a build owner, a risk approver | `owners` in the record |
| G1.3 | A one-page business case: value hypothesis, KPI, baseline method signed by finance, target, kill date | Evidence file |
| G1.4 | The data classes the agent will touch and the systems they live in | `data` in the record |
| G1.5 | Every action the agent can take and which system of record each one writes to | `tools` in the record |
| G1.6 | Risk tier from four questions: how autonomous, what data, customer-facing or not, reversible or not | `risk` in the record |
| G1.7 | A short note on regulated surfaces: hiring or scheduling decisions, payments, voice and biometrics, outbound calls, EU users, marketing claims | Evidence file |
| G1.8 | For every platform you rely on but do not own: what happens if it goes away | `platform.exit_path` |

## Who signs

- **Business owner** signs the business case (G1.3). If nobody will sign it, stop here.
- **Finance** signs the baseline method, not the target.
- **Risk approver** agrees the tier (G1.6) and the regulated-surface note (G1.7).

## Common mistakes

- A team or a mailbox as the business owner. It has to be a person who answers for a number.
- A baseline measured after the agent is live. Take at least a few weeks of "before" data first.
- No kill date. Without one, pilots never end.
- Vendor and staff-built agents left out of the inventory. They carry the same risks.
