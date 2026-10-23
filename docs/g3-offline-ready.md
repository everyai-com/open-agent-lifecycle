# G3 Offline ready

**Passed before** any user or site sees the agent. **Unlocks** lifecycle state `pilot`.

G3 proves the agent works and can be stopped, before a customer or employee depends on it.

## What to produce

| Control | Produce |
|---|---|
| G3.1 | An eval report that meets the G2.16 thresholds, and a regression suite that runs in CI on every prompt, model, tool and index change. Record `evals.pass_k` and `evals.last_run`. |
| G3.2 | A red-team report with every finding fixed or waived |
| G3.3 | OpenTelemetry GenAI traces from the first day, with content masked inside your own boundary. Record `observability.otel_service`. |
| G3.4 | Gateway config showing every model call carries a verified per-agent identity, and cost is tagged per agent and workload |
| G3.5 | Budgets at about 110 to 120 percent of the expected baseline, alerts at 80 and 100 percent, and per-request token and step caps (gateway budgets can overshoot). Record `cost.budget_monthly_usd`. |
| G3.6 | A test record showing provider failover between turns |
| G3.7 | A kill-switch test, with its type recorded: identity revocation, gateway block or platform disable. Record `kill_switch.type` and `kill_switch.last_tested`. |
| G3.8 | A runbook: how to roll back each lever on its own (prompt, model, index, tool) and incident steps (take the model offline, quarantine a session, pull an item from the index) |
| G3.9 | Voice agents only: latency from end of caller speech to first agent audio within about 800 ms at p95 |

For phone ordering agents, our companion eval pack `voice-order-evals` (v0.1 draft) produces evidence for G3.1 and G3.9.

## Who signs

- **Build owner** produces the evidence.
- **Security** signs the red-team result (G3.2) for tier 2 and 3.
- **Risk approver** signs the move to pilot.
- **Business owner** confirms the eval results meet the thresholds they signed.

## Common mistakes

- A kill switch that has never been pulled. Test it and write down the date.
- Failover to a different model family mid-conversation. Requests can break outright; fail over between turns, to the same model on another provider where you can.
- Uptime checks only. The worst failures return a success code with a wrong answer.
