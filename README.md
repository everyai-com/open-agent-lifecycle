# Open Agent Lifecycle

One governance record per AI agent, six gates that check it, and a crosswalk from each gate control to NIST AI RMF 1.0, ISO/IEC 42001:2023 Annex A, the OWASP Top 10 for Agentic Applications and the EU AI Act.

**Status: v0.1 draft. Feedback welcome.** The schema and gates will change before 1.0. Nobody has adopted this yet; we are publishing it to get it reviewed.

## The problem

Ask a large company four questions about its AI agents:

1. Which agents do we run, including the ones we bought and the ones staff built themselves?
2. Who owns each one, and what number is it meant to move?
3. Can we turn each one off in the next ten minutes, and when did we last try?
4. Which of our controls map to NIST, ISO/IEC 42001, OWASP and the EU AI Act?

Most can't answer from one place. Capability formats such as A2A Agent Cards and MCP server metadata describe what an agent can do. Runtime tools enforce policy on what it does. Cloud and SaaS vendors ship agent registries, but each one is tied to its own platform. None of these gives you a portable, vendor-neutral record of who owns the agent, what it may touch, what it costs, how to stop it, what lifecycle state it is in, and whether it passed the checks for that state.

This repository is that record, plus the gates and a CLI that checks it.

## What is in the box

| Path | What it is |
|---|---|
| [`schema/agent-record.schema.json`](schema/agent-record.schema.json) | JSON Schema for the Agent Record: owners, risk tier, tools, data classes, identity, kill switch, evals, cost, lifecycle state, and the status of every gate control |
| [`gates/gates.json`](gates/gates.json) | 45 controls across six gates: G1 Intake, G2 Design, G3 Offline ready, G4 Pilot, OP Operate, RT Retire |
| [`crosswalk/`](crosswalk/crosswalk.md) | Each control mapped to NIST AI RMF subcategories, ISO/IEC 42001 Annex A controls, OWASP agentic IDs and EU AI Act articles, with how each was checked |
| [`bin/oal.mjs`](bin/oal.mjs) | The `oal` CLI. Zero dependencies, Node.js 20 or later |
| [`examples/`](examples/) | Three fictional agents: a phone ordering agent, a freight quote agent, an internal coding agent |
| [`docs/`](docs/README.md) | A guide per gate (what to produce, who signs) and [how to adopt in a week](docs/adopt-in-a-week.md) |

## Quick start (60 seconds)

You need Node.js 20 or later. There is nothing to install; the package is not on npm yet.

```sh
git clone https://github.com/everyai-com/open-agent-lifecycle.git
cd open-agent-lifecycle
node bin/oal.mjs check examples/voice-ordering-agent.json --gate G3
```

Output from a real run:

```text
agent.ordering.voice  Phone ordering agent  1.4.0  (state: build)
Gate G3 Offline ready, checking G1, G2, G3 as of 2026-10-23: READY
  G1 Intake: 8 pass
  G2 Design: 15 pass, 2 n/a
    n/a    G2.5   Business numbers come through a semantic layer, not free text-to-SQL on raw tables
                  -> The agent reads the menu and writes draft orders; it reports no business numbers.
    n/a    G2.6   Retrieval is permission-filtered inside the store, access-list sync delay documented, and the agent abstains when context does not support an answer
                  -> No document retrieval; menu comes from a typed API.
  G3 Offline ready: 9 pass
  Total: 32 pass, 2 n/a, 0 waived, 0 fail
```

Exit code 0. The phone ordering agent may move to `pilot`.

Now an agent that is halfway through design:

```sh
node bin/oal.mjs check examples/coding-agent.json --gate G2
```

```text
agent.eng.coding  Internal coding agent  0.3.0  (state: design)
Gate G2 Design, checking G1, G2 as of 2026-10-23: NOT READY
  G1 Intake: 8 pass
  G2 Design: 6 pass, 5 n/a, 6 fail
    n/a    G2.2   Acting for a user uses short-lived delegated tokens (user as subject, agent as actor, 5 to 15 minutes); raw user tokens are never forwarded
                  -> Acts under its own identity only; it never acts for a signed-in user.
    n/a    G2.5   Business numbers come through a semantic layer, not free text-to-SQL on raw tables
                  -> Reports no business numbers.
    n/a    G2.6   Retrieval is permission-filtered inside the store, access-list sync delay documented, and the agent abstains when context does not support an answer
                  -> No retrieval index; it reads the repository through the source host API under its own scopes.
    FAIL   G2.7   No session combines untrusted input, sensitive data, and a write or outbound channel; read and write agents are split
                  -> not done
    n/a    G2.10  Writes are version-checked (If-Match), never blind-retried, idempotent, simulated first, and have a defined reversal
                  -> Opens pull requests only and cannot push to protected branches; closing the pull request is the reversal.
    FAIL   G2.11  All tool calls go through a gateway that holds the credentials; tool definitions pinned by hash; outbound domains allowlisted and monitored
                  -> not done
    n/a    G2.13  Personal data sent to tracing, eval sets, or tool servers is redacted or covered by the same contracts; voice uses speech recognition only, never voiceprints
                  -> Reads source code only; no personal data or voice.
    FAIL   G2.14  Eval seed set of 20 to 50 real failures from your own history, each agreed by two domain experts
                  -> not done
    FAIL   G2.15  Graders: code first, model judge second with judge-human agreement (kappa) of at least 0.7 on 100 to 200 expert-labelled samples
                  -> not done
    FAIL   G2.16  Thresholds signed by the business owner, including a pass^k floor and a critical-error ceiling; replay neutralises side effects
                  -> not done
    FAIL   G2.17  Red-team plan mapped to the OWASP Top 10 for Agentic Applications, plus abuse and prank inputs for customer-facing agents
                  -> not done
  Total: 14 pass, 5 n/a, 0 waived, 6 fail
```

Exit code 1. The coding agent stays in `design` until the threat model, gateway, evals and red-team plan are done.

Other things to try:

```sh
node bin/oal.mjs check examples/*.json          # each record against the gates its lifecycle_state claims
node bin/oal.mjs check examples/freight-quote-agent.json --json
node bin/oal.mjs check examples/freight-quote-agent.json --as-of 2027-04-01   # its waiver has expired by then
node bin/oal.mjs gates                          # print every control
npm test
```

## The lifecycle

```mermaid
flowchart LR
  intake([intake]) -->|G1 Intake| design([design])
  design -->|G2 Design| build([build])
  build -->|G3 Offline ready| pilot([pilot])
  pilot -->|G4 Pilot| production([production])
  production -->|OP Operate, every quarter| production
  production -->|RT Retire| retired([retired])
```

Any state can go to `retired` through RT. Gates are cumulative: a record in `production` must pass G1 to G4 and the OP controls.

| Gate | Passed before | Controls | What it is about | Who signs |
|---|---|---|---|---|
| [G1 Intake](docs/g1-intake.md) | any design work | 8 | Inventory, named owners, business case with a kill date, data and actions, risk tier, regulated surfaces, exit path | Business owner, finance (baseline), risk approver |
| [G2 Design](docs/g2-design.md) | the build starts | 17 | Agent identity and delegation, least privilege, revocation, injection containment, approvals bound to the exact action, safe writes, tool gateway, privacy, eval plan, red-team plan | Security, privacy, business owner (thresholds), risk approver |
| [G3 Offline ready](docs/g3-offline-ready.md) | any user or site sees it | 9 | Evals meet thresholds, red-team passed, traces, per-agent cost and budgets, failover, tested kill switch, runbook, voice latency | Build owner, security, risk approver |
| [G4 Pilot](docs/g4-pilot.md) | wider rollout | 6 | Staged autonomy, matched control sites, per-site override, operators see the same numbers as headquarters, live-sample evals, a dated go or stop decision | Business owner, finance, risk approver |
| [OP Operate](docs/op-operate.md) | each quarterly recertification | 4 | pass^k and kappa reporting, cost per successful outcome, materiality rubric for changes, pinned models, recertification | Business owner, risk approver |
| [RT Retire](docs/rt-retire.md) | deregistration | 1 | Revoke every identity layer, archive logs, deregister | Build owner, risk approver |

## The Agent Record

An excerpt from [`examples/voice-ordering-agent.json`](examples/voice-ordering-agent.json):

```json
{
  "schema_version": "0.1",
  "id": "agent.ordering.voice",
  "name": "Phone ordering agent",
  "lifecycle_state": "build",
  "source": "built",
  "channels": ["voice"],
  "owners": {
    "business": { "name": "Dana Whitfield, VP Operations", "kpi": "Phone orders completed without staff takeover, and ticket accuracy against the POS" },
    "build": "Platform engineering",
    "risk_approver": "Marcus Lee, CISO"
  },
  "risk": { "tier": 3, "autonomy": "act_with_approval", "customer_facing": true, "reversible": true },
  "tools": [{ "name": "order.create_draft", "server": "pos-gateway", "scopes": ["orders:draft"], "writes": true, "system_of_record": "POS" }],
  "data": [{ "class": "personal", "systems": ["POS"] }, { "class": "voice", "systems": ["telephony"] }],
  "identity": { "principal": "svc-agent-ordering-voice@corp.example", "delegation": "none", "revocation_layers": ["idp-session", "issued-tokens", "vaulted-tokens", "memory-and-caches"] },
  "kill_switch": { "type": "gateway-block", "last_tested": "2026-10-14" },
  "evals": { "suite": "voice-order-evals 0.1 plus 48 real failure transcripts", "pass_k": { "k": 3, "rate": 0.91 }, "judge_kappa": 0.78 },
  "cost": { "budget_monthly_usd": 4200, "alert_thresholds": [0.8, 1.0], "cost_per_success_usd": 0.21 },
  "recertify_by": "2027-01-15",
  "links": { "mcp_server": "https://pos-gateway.internal.example/mcp" },
  "controls": {
    "G2.5": { "status": "n/a", "reason": "The agent reads the menu and writes draft orders; it reports no business numbers." },
    "G3.7": { "status": "pass", "evidence": "evidence/g3.7.md" }
  }
}
```

People, companies and URLs in the examples are fictional.

## The rules the CLI enforces

- **pass** needs an `evidence` reference, and the record must contain the facts the control depends on. G3.7 passes only if `kill_switch.type` and `kill_switch.last_tested` are filled in.
- **n/a** needs a `reason`.
- **waived** needs a named business owner and a named risk approver, who must be two different people, and an `expires` date. After that date the control fails again.
- **open**, or a control missing from the record, fails.
- OP.4 fails once `recertify_by` has passed.
- Without `--gate`, a record is checked against the gates its `lifecycle_state` claims. So in CI, a pull request that moves an agent from `build` to `pilot` fails until G3 passes.
- Fields the schema does not define are allowed, so you can extend the record; prefix your own with `x_`. Unknown control IDs produce a warning, not a failure.

Exit codes: `0` every record is ready, `1` at least one is not, `2` usage or input error.

## Crosswalk

[`crosswalk/crosswalk.json`](crosswalk/crosswalk.json) maps each of the 45 controls to external frameworks; [`crosswalk/crosswalk.md`](crosswalk/crosswalk.md) is the same data as tables. A sample:

| Control | NIST AI RMF | ISO/IEC 42001 | OWASP agentic | EU AI Act |
|---|---|---|---|---|
| G1.1 Registered in the inventory | GOVERN 1.6 | A.4.2 | | Art. 49 |
| G2.9 Approvals bind to the exact action | GOVERN 3.2, MAP 3.5 | | ASI09, T10 | Art. 14 |
| G3.7 Kill switch tested | MANAGE 2.4 | | ASI10 | Art. 14 |
| RT.1 Retirement revokes every identity layer | GOVERN 1.7, MANAGE 2.4 | A.6.2.8 | ASI03 | Art. 26 |

We put accuracy ahead of coverage. Empty cells mean no framework item fits; partial fits carry a note. Every reference records how it was checked: NIST AI RMF and OWASP IDs against the primary documents, ISO/IEC 42001 Annex A against two public reproductions that agree (the standard is paywalled), and EU AI Act articles against a public reproduction of the official text. Two items we could not pin to an identifier are described in words and marked `unverified`. A mapping says the control produces relevant evidence; it does not say you are compliant.

## How it relates to A2A Agent Cards and MCP server metadata

It extends them; it does not replace them.

- An **A2A Agent Card** describes an agent's identity, skills and endpoint so other agents can call it.
- **MCP server metadata** describes the tools a server exposes.
- Neither says who owns the agent, what risk tier it is, what data it touches, what it may cost, how to stop it, what lifecycle state it is in, or what evidence backs that state.

The Agent Record carries those governance facts and points back to the capability descriptions through `links.a2a_agent_card`, `links.mcp_server` and `links.agent_bom` (an agent bill of materials, if you keep one). Capability and governance stay in separate documents with separate owners: engineers change the card, and the risk approver reviews changes to the record.

## Using it in CI

Keep one record per agent in a registry repository and run the check on every pull request. [docs/adopt-in-a-week.md](docs/adopt-in-a-week.md) has a five-day plan and a GitHub Actions snippet. This repository's own [CI workflow](.github/workflows/ci.yml) runs the tests and checks every example on Node.js 20 and 22.

## What this is not

- **Not a runtime control plane.** It does not block a tool call or revoke a token. It records whether you can, and whether you tested it.
- **Not an evidence auditor.** It checks that evidence is referenced and that the record holds the facts each control needs. Whether the evidence is any good is still a human review.
- **Not a certification or legal advice.** The crosswalk shows where a control helps; your auditors and counsel decide what counts.

## Roadmap for v0.2 (proposed, open to feedback)

- YAML records alongside JSON.
- An evidence folder check: every referenced evidence file exists and is signed off.
- A `tenancy` profile for franchise and multi-site operators: what headquarters, the operator and each site can see and stop.
- Proposing the governance fields upstream as an extension to existing capability-card formats rather than a competing format.

## Maintainers

[MagicTeams.ai](https://magicteams.ai). The gates generalise the delivery method we use to take an agent from first call to production.

## License

Apache-2.0. Copyright 2026 Saphaare Labs Private Limited. See [LICENSE](LICENSE).
