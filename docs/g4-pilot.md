# G4 Pilot

**Passed before** wider rollout. **Unlocks** lifecycle state `production`.

G4 turns "it works in testing" into "it moved the number, here, against a control group".

## What to produce

| Control | Produce |
|---|---|
| G4.1 | A rollout plan that goes shadow (agent drafts, people act), then assisted, then autonomous, and autonomous only for low-risk intents |
| G4.2 | A pilot design with pilot sites matched to control sites on volume, region and mix |
| G4.3 | A per-site feature flag, a fast human takeover path, and a site-level override |
| G4.4 | A dashboard where each site or franchise operator sees the same numbers headquarters sees for their sites: baseline against after, overrides, escalations, cost per successful outcome |
| G4.5 | Live-sample evals in production, because failures can return success codes |
| G4.6 | A decision record (go, iterate or stop) made on the date agreed at G1, with lift against control that is statistically credible |

## Who signs

- **Business owner** makes the go, iterate or stop call (G4.6).
- **Finance** confirms the measured lift against the G1 baseline method.
- **Site or franchise operators** in the pilot confirm they can see and override the agent (G4.3, G4.4).
- **Risk approver** signs the move to production.

## Common mistakes

- No control group, so normal week-to-week noise looks like lift.
- Operators who cannot see what the agent did at their site. In a franchise network, that is how trust is lost.
- Moving the decision date when the numbers are not there yet. Iterate is a valid answer; a moving date is not.
