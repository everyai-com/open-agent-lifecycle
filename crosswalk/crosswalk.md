# Crosswalk: gate controls to external frameworks

<!-- Generated from crosswalk.json by `npm run crosswalk`. Edit the JSON, not this file. -->

Version 0.1.0, references checked on 2026-10-23.

A mapping means passing the control produces evidence that is relevant to that framework item. It does not mean passing the control makes you compliant with it. Accuracy came first: where no framework item fits, the cell is empty, and partial fits carry a note.

How each framework was checked:

- **NIST AI RMF**: NIST AI Risk Management Framework 1.0 (NIST AI 100-1, January 2023) (https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf). Primary: subcategory IDs and wording taken from Tables 1 to 4 of the NIST AI 100-1 PDF. Titles here are the first sentence of each subcategory.
- **ISO/IEC 42001**: ISO/IEC 42001:2023, Annex A (normative) reference control objectives and controls (https://www.iso.org/standard/42001). Secondary: the standard is paywalled. Control numbers and short titles were checked against two independent public reproductions that agree on all 38 Annex A controls (a third site we found listed different, wrong numbers, so check your licensed copy). Titles are short names, not ISO text.
- **OWASP agentic**: OWASP Top 10 for Agentic Applications for 2026 (OWASP GenAI Security Project, December 2025) (https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/). Primary: ASI01 to ASI10 taken from the published PDF. T-numbers (Agentic AI Threats and Mitigations guide) and LLMxx:2025 IDs (Top 10 for LLM Applications 2025) are as cited in Appendix A of that same PDF.
- **EU AI Act**: Regulation (EU) 2024/1689 (Artificial Intelligence Act) (https://eur-lex.europa.eu/eli/reg/2024/1689/oj). Secondary: article numbers, titles and the paragraphs cited were checked on artificialintelligenceact.eu, which reproduces the official text; EUR-Lex blocked automated access. Most cited articles bind only high-risk systems (see applies_to). Some application dates have been amended since 2024; check the consolidated text.
- **Other**: Related specifications and laws. Context for the control, not a compliance mapping. Status is given per item.

Items marked `(unverified)` are described in words because we could not confirm an identifier. Each reference's status is listed in the tables at the end.

## G1 Intake

| Control | NIST AI RMF | ISO/IEC 42001 | OWASP agentic | EU AI Act | Other |
|---|---|---|---|---|---|
| **G1.1** Registered in the inventory with id, name, version, channel, and source (built, bought, vendor, or staff-built) | GOVERN 1.6 | A.4.2 |  | Art. 49 |  |
| **G1.2** Named business owner accountable for a business number, plus a build owner and a risk approver | GOVERN 2.1, GOVERN 2.3 | A.3.2 |  |  |  |
| **G1.3** Value hypothesis, KPI baseline method signed by finance, target, and kill date | MAP 1.4, MAP 3.1, MAP 3.2, MANAGE 1.1 |  |  |  |  |
| **G1.4** Data classes the agent touches are declared (payment, personal, financial, employee, voice) | MAP 4.1 | A.4.3 |  |  |  |
| **G1.5** Actions the agent can take and the systems of record it writes to are listed | MAP 2.1, MAP 3.3 | A.6.2.2 | ASI02 |  |  |
| **G1.6** Risk tier set from autonomy, data class, customer exposure, and reversibility | GOVERN 1.3, MAP 1.5, MAP 5.1 | A.5.2, A.5.4 |  |  |  |
| **G1.7** Regulated surfaces flagged: hiring and scheduling decisions, payments, voice biometrics, outbound calls, EU users, marketing claims | GOVERN 1.1, MAP 1.1 |  |  | Art. 5, Art. 6, Art. 50 | BIPA 740 ILCS 14/10 |
| **G1.8** Platform dependency and exit path recorded for anything the agent relies on but you do not own | GOVERN 6.1, GOVERN 6.2 | A.10.2, A.10.3 |  |  |  |

- **G1.1**: ISO/IEC 42001 Annex A has no control named for an AI system inventory; A.4.2 (documenting the resources of an AI system) is the closest fit. Art. 49 registration in the EU database applies to high-risk systems only and does not replace an internal inventory.
- **G1.3**: The kill date puts a date on the MANAGE 1.1 decision to proceed or stop.
- **G1.5**: Listing tools and write targets is the precondition for scoping them to least agency (ASI02).
- **G1.7**: Art. 50(1) requires that people are told they are interacting with an AI system unless that is obvious; it applies regardless of risk class. Application dates in the AI Act have been amended since 2024, so check the current consolidated text.

## G2 Design

| Control | NIST AI RMF | ISO/IEC 42001 | OWASP agentic | EU AI Act | Other |
|---|---|---|---|---|---|
| **G2.1** Agent has its own non-human identity in your identity provider; no shared service accounts |  |  | ASI03, T3 |  |  |
| **G2.2** Acting for a user uses short-lived delegated tokens (user as subject, agent as actor, 5 to 15 minutes); raw user tokens are never forwarded |  |  | ASI03 |  | RFC 8693 |
| **G2.3** Least-privilege scope per tool; writes run under the real user's permissions in the target system |  |  | ASI02, ASI03, LLM06:2025 |  |  |
| **G2.4** Revocation plan reaches every layer: identity session, issued tokens, stored third-party tokens, retrieval access lists, agent memory and caches | MANAGE 2.4 |  | ASI03, ASI10 |  |  |
| **G2.5** Business numbers come through a semantic layer, not free text-to-SQL on raw tables |  | A.7.4 | LLM09:2025 |  |  |
| **G2.6** Retrieval is permission-filtered inside the store, access-list sync delay documented, and the agent abstains when context does not support an answer | MAP 2.2 |  | LLM08:2025, LLM02:2025 |  |  |
| **G2.7** No session combines untrusted input, sensitive data, and a write or outbound channel; read and write agents are split |  |  | ASI01, LLM01:2025 |  |  |
| **G2.8** Write agents accept only schema-validated intents through narrow tools, not generic update |  |  | ASI02, LLM06:2025 |  |  |
| **G2.9** Approvals bind to the exact action: hashed intent, single-use token with expiry, card rendered from the intent, approver authority re-checked at execution | GOVERN 3.2, MAP 3.5 |  | ASI09, T10 | Art. 14 |  |
| **G2.10** Writes are version-checked (If-Match), never blind-retried, idempotent, simulated first, and have a defined reversal | MEASURE 2.6 |  |  |  |  |
| **G2.11** All tool calls go through a gateway that holds the credentials; tool definitions pinned by hash; outbound domains allowlisted and monitored | MANAGE 3.1 |  | ASI04, T17, ASI03 |  |  |
| **G2.12** Model and feature checked against the provider contract for retention and training; payment card data never reaches a model | GOVERN 6.1, MEASURE 2.10 | A.10.3 | LLM02:2025 |  | PCI DSS scope (unverified) |
| **G2.13** Personal data sent to tracing, eval sets, or tool servers is redacted or covered by the same contracts; voice uses speech recognition only, never voiceprints | MEASURE 2.10 |  | LLM02:2025 |  | BIPA 740 ILCS 14/10 |
| **G2.14** Eval seed set of 20 to 50 real failures from your own history, each agreed by two domain experts | MEASURE 1.1, MEASURE 2.1, MAP 2.3 | A.6.2.4 |  |  |  |
| **G2.15** Graders: code first, model judge second with judge-human agreement (kappa) of at least 0.7 on 100 to 200 expert-labelled samples | MEASURE 1.3, MEASURE 2.13 | A.6.2.4 |  |  |  |
| **G2.16** Thresholds signed by the business owner, including a pass^k floor and a critical-error ceiling; replay neutralises side effects | MAP 1.5, MEASURE 2.3 | A.6.2.4 |  |  |  |
| **G2.17** Red-team plan mapped to the OWASP Top 10 for Agentic Applications, plus abuse and prank inputs for customer-facing agents | GOVERN 4.3, MEASURE 2.7 |  | ASI01 to ASI10 | Art. 15 |  |

- **G2.1**: NIST AI RMF 1.0 and ISO/IEC 42001 Annex A do not address agent identity directly.
- **G2.5**: Partial fit: these cover data quality and wrong outputs in general, not the semantic-layer pattern itself.
- **G2.7**: Containment by design: the session that reads untrusted input cannot also reach sensitive data and a write or outbound channel.
- **G2.10**: MEASURE 2.6 asks that the system can fail safely. Version checks, idempotency and a defined reversal are how a write agent does that; no framework names these mechanisms.

## G3 Offline ready

| Control | NIST AI RMF | ISO/IEC 42001 | OWASP agentic | EU AI Act | Other |
|---|---|---|---|---|---|
| **G3.1** Evals meet thresholds; the regression suite runs in CI on every prompt, model, tool, and index change | MEASURE 2.3, MEASURE 2.5, MANAGE 1.1 | A.6.2.4, A.6.2.5 |  | Art. 15 |  |
| **G3.2** Red-team passed, with findings fixed or waived | MEASURE 2.7, MANAGE 1.3, MANAGE 1.4 |  | ASI01 to ASI10 | Art. 15 |  |
| **G3.3** OpenTelemetry GenAI traces from day one, with content masked inside your boundary | MEASURE 2.4 | A.6.2.8 | T8 | Art. 12, Art. 26 | OpenTelemetry GenAI semantic conventions |
| **G3.4** Every model call goes through a gateway with verified per-agent identity; cost tagged per agent and workload |  | A.4.5 | ASI03 |  |  |
| **G3.5** Budgets at about 110 to 120 percent of baseline with 80 and 100 percent alerts, plus per-request token and step caps |  | A.4.5 | T4, ASI02 |  |  |
| **G3.6** Provider failover tested between turns | GOVERN 6.2, MANAGE 3.1 | A.10.3 |  |  |  |
| **G3.7** Kill switch tested, and its type recorded (identity revocation, gateway block, or platform disable) | MANAGE 2.4 |  | ASI10 | Art. 14 |  |
| **G3.8** Runbook written: rollback per lever (prompt, model, index, tool) and incident steps (take model offline, quarantine session, pull index item) | MANAGE 2.3, MANAGE 4.1, MANAGE 4.3 | A.8.4 |  | Art. 73 |  |
| **G3.9** Voice agents meet the latency budget (about 800 ms from end of speech to first reply), measured at p95 | MEASURE 2.3 | A.6.2.4 |  |  |  |

- **G3.2**: A waiver is the 'accepting' response in MANAGE 1.3, so record the residual risk it leaves (MANAGE 1.4).
- **G3.3**: Art. 26(6): deployers of high-risk systems keep the logs they control for at least six months.
- **G3.4**: Covers the per-agent identity at the model gateway. Cost attribution itself has no direct framework control.
- **G3.5**: Partial fit: spend budgets are an operating control; token and step caps limit resource overload.
- **G3.7**: Art. 14(4)(e): a 'stop' button or similar procedure that brings a high-risk system to a halt in a safe state.

## G4 Pilot

| Control | NIST AI RMF | ISO/IEC 42001 | OWASP agentic | EU AI Act | Other |
|---|---|---|---|---|---|
| **G4.1** Autonomy staged shadow, then assisted, then autonomous, and autonomous only for low-risk intents | GOVERN 3.2, MAP 3.5 | A.6.2.5 |  | Art. 14 |  |
| **G4.2** Pilot sites run next to matched control sites | MEASURE 2.3 | A.6.2.5 |  |  |  |
| **G4.3** Per-site feature flag, human takeover, and site-level override | MANAGE 2.4, MANAGE 4.1 |  |  | Art. 14 |  |
| **G4.4** Each tenant or site owner sees the same numbers headquarters sees for their sites: baseline vs after, overrides, escalations, cost per successful outcome | MAP 5.2, MEASURE 2.8 | A.8.5 |  | Art. 13 |  |
| **G4.5** Live-sample evals in production, because failures can return success codes | MEASURE 2.4, MEASURE 3.1, MANAGE 4.1 | A.6.2.6 |  | Art. 72 |  |
| **G4.6** Go, iterate, or stop decision on the pre-agreed date, with statistically credible lift against control | MANAGE 1.1 |  |  |  |  |

- **G4.4**: Art. 13 applies where a site operator is the deployer of a high-risk system supplied by headquarters; otherwise treat it as good practice.

## OP Operate

| Control | NIST AI RMF | ISO/IEC 42001 | OWASP agentic | EU AI Act | Other |
|---|---|---|---|---|---|
| **OP.1** Quality reported as pass^k and judge agreement (kappa), never raw percent agreement; value as cost per successful outcome | MEASURE 1.2, MEASURE 2.13, MANAGE 2.2 | A.6.2.6 |  |  |  |
| **OP.2** Materiality rubric applied to every change; re-approval when it triggers | MANAGE 4.1, MANAGE 4.2 | Main-body clause on planning of changes (unverified) |  | Art. 3(23), Art. 43(4) |  |
| **OP.3** Model versions pinned; upgrades pass regression evals first | MANAGE 3.1, MANAGE 3.2 | A.6.2.4, A.10.3 | ASI04 |  |  |
| **OP.4** Quarterly recertification of owner, tier, permissions, and eval currency; dormant agents retired | GOVERN 1.5, GOVERN 1.6, GOVERN 1.7 |  |  |  |  |

## RT Retire

| Control | NIST AI RMF | ISO/IEC 42001 | OWASP agentic | EU AI Act | Other |
|---|---|---|---|---|---|
| **RT.1** Retirement revokes every identity layer, archives logs, and deregisters the agent | GOVERN 1.7, MANAGE 2.4 | A.6.2.8 | ASI03 | Art. 26 |  |

- **RT.1**: No ISO/IEC 42001 Annex A control is dedicated to retirement; A.6.2.8 covers the event logs you archive. For high-risk systems the Art. 26(6) log-retention duty outlives the agent. Leftover identities and tokens are an ASI03 risk.

## References

### NIST AI RMF

| ID | Title | Status |
|---|---|---|
| GOVERN 1.1 | Legal and regulatory requirements involving AI are understood, managed, and documented. | verified |
| GOVERN 1.3 | Processes, procedures, and practices are in place to determine the needed level of risk management activities based on the organization’s risk tolerance. | verified |
| GOVERN 1.5 | Ongoing monitoring and periodic review of the risk management process and its outcomes are planned and organizational roles and responsibilities clearly defined, including determining the frequency of periodic review. | verified |
| GOVERN 1.6 | Mechanisms are in place to inventory AI systems and are resourced according to organizational risk priorities. | verified |
| GOVERN 1.7 | Processes and procedures are in place for decommissioning and phasing out AI systems safely and in a manner that does not increase risks or decrease the organization’s trustworthiness. | verified |
| GOVERN 2.1 | Roles and responsibilities and lines of communication related to mapping, measuring, and managing AI risks are documented and are clear to individuals and teams throughout the organization. | verified |
| GOVERN 2.3 | Executive leadership of the organization takes responsibility for decisions about risks associated with AI system development and deployment. | verified |
| GOVERN 3.2 | Policies and procedures are in place to define and differentiate roles and responsibilities for human-AI configurations and oversight of AI systems. | verified |
| GOVERN 4.3 | Organizational practices are in place to enable AI testing, identification of incidents, and information sharing. | verified |
| GOVERN 6.1 | Policies and procedures are in place that address AI risks associated with third-party entities, including risks of infringement of a third-party’s intellectual property or other rights. | verified |
| GOVERN 6.2 | Contingency processes are in place to handle failures or incidents in third-party data or AI systems deemed to be high-risk. | verified |
| MANAGE 1.1 | A determination is made as to whether the AI system achieves its intended purposes and stated objectives and whether its development or deployment should proceed. | verified |
| MANAGE 1.3 | Responses to the AI risks deemed high priority, as identified by the MAP function, are developed, planned, and documented. | verified |
| MANAGE 1.4 | Negative residual risks (defined as the sum of all unmitigated risks) to both downstream acquirers of AI systems and end users are documented. | verified |
| MANAGE 2.2 | Mechanisms are in place and applied to sustain the value of deployed AI systems. | verified |
| MANAGE 2.3 | Procedures are followed to respond to and recover from a previously unknown risk when it is identified. | verified |
| MANAGE 2.4 | Mechanisms are in place and applied, and responsibilities are assigned and understood, to supersede, disengage, or deactivate AI systems that demonstrate performance or outcomes inconsistent with intended use. | verified |
| MANAGE 3.1 | AI risks and benefits from third-party resources are regularly monitored, and risk controls are applied and documented. | verified |
| MANAGE 3.2 | Pre-trained models which are used for development are monitored as part of AI system regular monitoring and maintenance. | verified |
| MANAGE 4.1 | Post-deployment AI system monitoring plans are implemented, including mechanisms for capturing and evaluating input from users and other relevant AI actors, appeal and override, decommissioning, incident response, recovery, and change management. | verified |
| MANAGE 4.2 | Measurable activities for continual improvements are integrated into AI system updates and include regular engagement with interested parties, including relevant AI actors. | verified |
| MANAGE 4.3 | Incidents and errors are communicated to relevant AI actors, including affected communities. | verified |
| MAP 1.1 | Intended purposes, potentially beneficial uses, context-specific laws, norms and expectations, and prospective settings in which the AI system will be deployed are understood and documented. | verified |
| MAP 1.4 | The business value or context of business use has been clearly defined or – in the case of assessing existing AI systems – re-evaluated. | verified |
| MAP 1.5 | Organizational risk tolerances are determined and documented. | verified |
| MAP 2.1 | The specific tasks and methods used to implement the tasks that the AI system will support are defined (e.g., classifiers, generative models, recommenders). | verified |
| MAP 2.2 | Information about the AI system’s knowledge limits and how system output may be utilized and overseen by humans is documented. | verified |
| MAP 2.3 | Scientific integrity and TEVV considerations are identified and documented, including those related to experimental design, data collection and selection (e.g., availability, representativeness, suitability), system trustworthiness, and construct validation. | verified |
| MAP 3.1 | Potential benefits of intended AI system functionality and performance are examined and documented. | verified |
| MAP 3.2 | Potential costs, including non-monetary costs, which result from expected or realized AI errors or system functionality and trustworthiness – as connected to organizational risk tolerance – are examined and documented. | verified |
| MAP 3.3 | Targeted application scope is specified and documented based on the system’s capability, established context, and AI system categorization. | verified |
| MAP 3.5 | Processes for human oversight are defined, assessed, and documented in accordance with organizational policies from the GOVERN function. | verified |
| MAP 4.1 | Approaches for mapping AI technology and legal risks of its components – including the use of third-party data or software – are in place, followed, and documented, as are risks of infringement of a third party’s intellectual property or other rights. | verified |
| MAP 5.1 | Likelihood and magnitude of each identified impact (both potentially beneficial and harmful) based on expected use, past uses of AI systems in similar contexts, public incident reports, feedback from those external to the team that developed or deployed the AI system, or other data are identified and documented. | verified |
| MAP 5.2 | Practices and personnel for supporting regular engagement with relevant AI actors and integrating feedback about positive, negative, and unanticipated impacts are in place and documented. | verified |
| MEASURE 1.1 | Approaches and metrics for measurement of AI risks enumerated during the MAP function are selected for implementation starting with the most significant AI risks. | verified |
| MEASURE 1.2 | Appropriateness of AI metrics and effectiveness of existing controls are regularly assessed and updated, including reports of errors and potential impacts on affected communities. | verified |
| MEASURE 1.3 | Internal experts who did not serve as front-line developers for the system and/or independent assessors are involved in regular assessments and updates. | verified |
| MEASURE 2.1 | Test sets, metrics, and details about the tools used during TEVV are documented. | verified |
| MEASURE 2.10 | Privacy risk of the AI system – as identified in the MAP function – is examined and documented. | verified |
| MEASURE 2.13 | Effectiveness of the employed TEVV metrics and processes in the MEASURE function are evaluated and documented. | verified |
| MEASURE 2.3 | AI system performance or assurance criteria are measured qualitatively or quantitatively and demonstrated for conditions similar to deployment setting(s). | verified |
| MEASURE 2.4 | The functionality and behavior of the AI system and its components – as identified in the MAP function – are monitored when in production. | verified |
| MEASURE 2.5 | The AI system to be deployed is demonstrated to be valid and reliable. | verified |
| MEASURE 2.6 | The AI system is evaluated regularly for safety risks – as identified in the MAP function. The AI system to be deployed is demonstrated to be safe, its residual negative risk does not exceed the risk tolerance, and it can fail safely, particularly if made to operate beyond its knowledge limits. | verified |
| MEASURE 2.7 | AI system security and resilience – as identified in the MAP function – are evaluated and documented. | verified |
| MEASURE 2.8 | Risks associated with transparency and accountability – as identified in the MAP function – are examined and documented. | verified |
| MEASURE 3.1 | Approaches, personnel, and documentation are in place to regularly identify and track existing, unanticipated, and emergent AI risks based on factors such as intended and actual performance in deployed contexts. | verified |

### ISO/IEC 42001

| ID | Title | Status |
|---|---|---|
| A.10.2 | Allocating responsibilities | verified-secondary |
| A.10.3 | Suppliers | verified-secondary |
| A.3.2 | AI roles and responsibilities | verified-secondary |
| A.4.2 | Resource documentation | verified-secondary |
| A.4.3 | Data resources | verified-secondary |
| A.4.5 | System and computing resources | verified-secondary |
| A.5.2 | AI system impact assessment process | verified-secondary |
| A.5.4 | Assessing AI system impact on individuals or groups of individuals | verified-secondary |
| A.6.2.2 | AI system requirements and specification | verified-secondary |
| A.6.2.4 | AI system verification and validation | verified-secondary |
| A.6.2.5 | AI system deployment | verified-secondary |
| A.6.2.6 | AI system operation and monitoring | verified-secondary |
| A.6.2.8 | AI system recording of event logs | verified-secondary |
| A.7.4 | Quality of data for AI systems | verified-secondary |
| A.8.4 | Communication of incidents | verified-secondary |
| A.8.5 | Information for interested parties | verified-secondary |
| Main-body clause on planning of changes | ISO/IEC 42001:2023 main-body clause on planning changes to the AI management system. The clause number was not verified, so it is described in words. | unverified |

### OWASP agentic

| ID | Title | Status |
|---|---|---|
| ASI01 | Agent Goal Hijack | verified |
| ASI02 | Tool Misuse and Exploitation | verified |
| ASI03 | Identity and Privilege Abuse | verified |
| ASI04 | Agentic Supply Chain Vulnerabilities | verified |
| ASI05 | Unexpected Code Execution (RCE) | verified |
| ASI06 | Memory & Context Poisoning | verified |
| ASI07 | Insecure Inter-Agent Communication | verified |
| ASI08 | Cascading Failures | verified |
| ASI09 | Human-Agent Trust Exploitation | verified |
| ASI10 | Rogue Agents | verified |
| LLM01:2025 | Prompt Injection (Top 10 for LLM Applications 2025) | verified |
| LLM02:2025 | Sensitive Information Disclosure (Top 10 for LLM Applications 2025) | verified |
| LLM06:2025 | Excessive Agency (Top 10 for LLM Applications 2025) | verified |
| LLM08:2025 | Vector and Embedding Weaknesses (Top 10 for LLM Applications 2025) | verified |
| LLM09:2025 | Misinformation (Top 10 for LLM Applications 2025) | verified |
| T10 | Overwhelming Human in the Loop (Agentic AI Threats and Mitigations) | verified |
| T17 | Supply Chain Compromise (Agentic AI Threats and Mitigations) | verified |
| T3 | Privilege Compromise (Agentic AI Threats and Mitigations) | verified |
| T4 | Resource Overload (Agentic AI Threats and Mitigations) | verified |
| T8 | Repudiation & Untraceability (Agentic AI Threats and Mitigations) | verified |

### EU AI Act

| ID | Title | Applies to | Status |
|---|---|---|---|
| Art. 12 | Record-keeping | high-risk | verified-secondary |
| Art. 13 | Transparency and provision of information to deployers | high-risk | verified-secondary |
| Art. 14 | Human oversight | high-risk | verified-secondary |
| Art. 15 | Accuracy, robustness and cybersecurity | high-risk | verified-secondary |
| Art. 26 | Obligations of deployers of high-risk AI systems (para. 5: monitor and suspend; para. 6: keep logs at least six months) | high-risk | verified-secondary |
| Art. 3(23) | Definition of 'substantial modification' | definition | verified-secondary |
| Art. 43(4) | Conformity assessment: a new assessment after a substantial modification | high-risk | verified-secondary |
| Art. 49 | Registration | high-risk | verified-secondary |
| Art. 5 | Prohibited AI practices | all AI systems | verified-secondary |
| Art. 50 | Transparency obligations for providers and deployers of certain AI systems | AI systems that interact with people, any risk class | verified-secondary |
| Art. 6 | Classification rules for high-risk AI systems | classification | verified-secondary |
| Art. 72 | Post-market monitoring by providers and post-market monitoring plan for high-risk AI systems | high-risk | verified-secondary |
| Art. 73 | Reporting of serious incidents | high-risk | verified-secondary |

### Other

| ID | Title | Status |
|---|---|---|
| BIPA 740 ILCS 14/10 | Illinois Biometric Information Privacy Act, definitions: 'biometric identifier' includes a voiceprint | verified-secondary |
| OpenTelemetry GenAI semantic conventions | OpenTelemetry semantic conventions for generative AI and agent spans. The spec has moved to its own repository; check its stability status before pinning attribute names. | verified |
| PCI DSS scope | PCI DSS: systems that store, process or transmit cardholder data, or connect to them, are in scope. Keeping card data away from the model and its tooling is how teams try to keep the AI stack out of the cardholder data environment; confirm scope with your assessor. No requirement number is cited because we did not verify one. | unverified |
| RFC 8693 | OAuth 2.0 Token Exchange; section 4.1 defines the 'act' (actor) claim used for delegation | verified |
