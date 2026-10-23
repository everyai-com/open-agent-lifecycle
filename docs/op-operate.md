# OP Operate

**Checked** at every quarterly recertification while the agent is in `production`. A production record must keep passing G1 to G4 as well.

## What to produce

| Control | Produce |
|---|---|
| OP.1 | A quarterly report: quality as pass^k and judge-human kappa (never raw percent agreement), value as cost per successful outcome. Record `cost.cost_per_success_usd`. |
| OP.2 | A change log with a materiality rubric applied to every change. When a change is material (new tool, new data class, new autonomy, model family change), it goes back through the relevant gate. |
| OP.3 | Pinned model versions in `models`, with upgrades only after the regression evals pass |
| OP.4 | Recertification of owner, tier, permissions and eval currency, with the next date in `recertify_by`. Dormant agents are retired. |

`oal check` fails OP.4 once `recertify_by` has passed, so an overdue recertification shows up in CI on its own.

## Who signs

- **Business owner** and **risk approver** sign each recertification.
- **Build owner** signs model upgrades (OP.3) after the regression suite passes.

## Common mistakes

- Reporting "95% accurate" from a single run. Report pass^k, which is what customers feel as consistency.
- Letting a vendor upgrade the model underneath you. Pin versions, and make model-change notice a contract term.
