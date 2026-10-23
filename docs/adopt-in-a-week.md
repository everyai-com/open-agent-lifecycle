# How to adopt in a week

This is a plan for a platform or risk team that has several agents running already and wants a register it can defend by Friday. It assumes no new tooling: a git repository, JSON files and this CLI.

What you will have at the end of the week:
- One Agent Record per agent you know about, in version control.
- A named owner, risk tier and kill-switch type for each.
- CI that refuses to move an agent to a later lifecycle state until its gate passes.
- An honest list of gaps, each with an owner and an expiry date.

What you will not have: evals, red-team results and pilots with control groups. Those take weeks, and the register tells you which agents need them first.

## Day 1: inventory

1. List every agent you can find: built in-house, bought, embedded in a vendor product, and built by staff on their own. Ask finance for AI line items and ask identity admins which apps hold OAuth grants to agents. Vendor and staff-built agents carry the same risks.
2. Create a registry repository with one file per agent: `agents/<id>.json`. Start from the closest example in `examples/`.
3. Set `lifecycle_state` honestly. Anything customers or staff already use is `production`, whatever the project plan says.
4. Run `node bin/oal.mjs check agents/*.json --gate G1`. Expect a lot of red.

## Day 2: owners and tiers

1. Fill `owners` for every record: a business owner who answers for a number, a build owner, and a risk approver. If nobody will be the business owner, mark the agent for retirement.
2. Set `risk` (tier, autonomy, customer-facing, reversible) and list `data` and `tools`.
3. Write the one-page G1.7 note on regulated surfaces for each customer-facing agent.
4. Aim: every agent passes G1.

## Day 3: kill switches

1. For every agent in `production` or `pilot`, write down how you would stop it in the next ten minutes: identity revocation, gateway block or platform disable. Record it in `kill_switch.type`.
2. Pull the switch on at least the highest-tier agent, in a controlled window, and record `kill_switch.last_tested`.
3. Check `identity.revocation_layers` against reality. Stored third-party tokens and agent memory are the layers most often missed.

## Day 4: put it in CI

1. Copy `bin/`, `src/`, `schema/` and `gates/` into the registry repository (no dependencies), or add this repository as a git submodule. A published package will follow.
2. Add a CI step that runs `node bin/oal.mjs check agents/*.json` on every pull request. Without `--gate`, each record is checked against the gates its `lifecycle_state` claims, so a pull request that moves an agent from `build` to `pilot` fails until G3 passes.
3. Require review from the risk approver on any change to `lifecycle_state`, `risk` or a waiver (for example with a CODEOWNERS rule).

```yaml
# .github/workflows/agents.yml in your registry repository
name: agent-gates
on: [pull_request]
jobs:
  gates:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: node bin/oal.mjs check agents/*.json
```

## Day 5: gaps, waivers and dates

Your production agents will fail controls from G2 to G4 that nobody did when they launched. You have three honest options for each failure:

1. **Fix it** if it is quick, and record the evidence.
2. **Waive it** with the business owner and the risk approver named (two different people) and an expiry date, usually 90 days. The CLI accepts the record, and the waiver stays visible until it expires, at which point CI fails again.
3. **Retire the agent** if nobody will own the risk.

Then set `recertify_by` for every production agent (one quarter out) and share the register with the people who will ask for it: the leadership team, internal audit and security. The [crosswalk](../crosswalk/crosswalk.md) shows which NIST AI RMF, ISO/IEC 42001, OWASP and EU AI Act items each control helps evidence.

## After the first week

- Work the waiver list down, highest tier first. For most teams that means evals (G2.14 to G2.16), the threat model (G2.7) and the gateway (G2.11).
- Put new agents through G1 before anyone writes code.
- Run the quarterly recertification (OP.4) on the date in each record. CI will remind you when one is overdue.
