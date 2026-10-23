# G2 Design

**Passed before** the build starts. **Unlocks** lifecycle state `build`.

G2 is where most production incidents are prevented: identity, permissions, injection containment and the eval plan are cheap to get right on paper and expensive to retrofit.

## What to produce

**Identity and access**
- G2.1: the agent's own non-human identity in your identity provider. No shared service accounts. Record it in `identity.principal`.
- G2.2: if the agent acts for a signed-in user, a short-lived delegated token with the user as subject and the agent as actor (OAuth 2.0 Token Exchange, RFC 8693), 5 to 15 minutes. Never forward the user's own token.
- G2.3: a tool manifest with the narrowest scope per tool. Writes run under the real user's permissions in the target system, so existing separation of duties still holds.
- G2.4: a revocation plan that reaches every layer listed in `identity.revocation_layers`: identity session, issued tokens, stored third-party tokens, retrieval access lists, agent memory and caches.

**Data and retrieval**
- G2.5: business numbers come from a semantic layer or governed metrics, not free text-to-SQL on raw tables.
- G2.6: retrieval filters by permission inside the store, the access-list sync delay is written down, and the agent says "I don't know" when the context does not support an answer.

**Injection and actions**
- G2.7: a threat model showing that no single session combines untrusted input, sensitive data, and a write or outbound channel. Split read agents from write agents.
- G2.8: write agents accept only schema-validated intents through narrow tools ("refund up to $X on order Y"), never a generic update.
- G2.9: approvals bind to the exact action: hash the intent, issue a single-use token with an expiry, render the approval card from the intent rather than from model text, and re-check the approver's authority at execution.
- G2.10: writes are version-checked (If-Match), idempotent, never blindly retried, run in simulate mode first, and each write tool has a defined reversal.
- G2.11: all tool calls go through a gateway that holds the credentials. Tool definitions are pinned by hash and outbound domains are allowlisted and monitored.

**Privacy**
- G2.12: the model and feature you use are checked against your provider contract for retention and training. Payment card data never reaches a model.
- G2.13: personal data sent to tracing, eval sets or tool servers is redacted or covered by the same contracts. Voice agents use speech recognition only, never voiceprints or speaker identification.

**Evals**
- G2.14: a seed set of 20 to 50 real failures from your own history, each agreed by two domain experts.
- G2.15: graders in code first; a model judge only where code cannot judge, calibrated to a judge-human kappa of at least 0.7 on 100 to 200 expert-labelled samples.
- G2.16: thresholds signed by the business owner, including a pass^k floor (all k tries succeed) and a ceiling on critical errors. Replays must not send real messages or make real writes.
- G2.17: a red-team plan mapped to the OWASP Top 10 for Agentic Applications, plus abuse and prank inputs for customer-facing agents.

## Who signs

- **Security** signs G2.1 to G2.11 for tier 2 and 3 agents.
- **Privacy or legal** signs G2.12 and G2.13.
- **Business owner** signs the thresholds (G2.16). The record names them in `evals.threshold_signed_by`.
- **Risk approver** signs the gate as a whole.

## Common mistakes

- Treating a prompt-injection classifier as the boundary. Classifiers are a layer; the session split in G2.7 is the boundary.
- Approvals as a chat button that approves "the agent's suggestion" instead of a specific, hashed action.
- Eval sets written from imagination instead of real failures.
