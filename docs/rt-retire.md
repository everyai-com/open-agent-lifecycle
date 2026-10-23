# RT Retire

**Passed before** the agent is deregistered. **Unlocks** lifecycle state `retired`.

Retired agents that still hold tokens are a standing risk. Retirement is a checklist, not a calendar entry.

## What to produce

RT.1, a decommission record showing:

1. Every identity layer revoked: identity session, issued tokens, stored third-party tokens, retrieval access lists, agent memory and caches (the same list as `identity.revocation_layers`).
2. Logs and traces archived for the retention period your obligations require.
3. Tools, gateway routes and schedules removed.
4. The record's `lifecycle_state` set to `retired`, with the date in `retire_by`.

## Who signs

- **Build owner** carries it out.
- **Risk approver** confirms revocation reached every layer.
- **Business owner** confirms the business process no longer depends on the agent.

## Common mistakes

- Disabling the agent's login but leaving long-lived third-party tokens in a vault.
- Deleting logs you are required to keep.
