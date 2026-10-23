# Contributing

Thank you for looking. This is a v0.1 draft and the most useful contributions right now are:

- **Corrections to the crosswalk.** If an identifier or title is wrong, say which source you checked. Cite the primary text where you can (NIST AI 100-1, the OWASP PDF, the Official Journal text of the EU AI Act, your licensed copy of ISO/IEC 42001). Do not add an identifier you have not checked; describe the section in words and mark it `unverified` instead.
- **Controls that are missing or wrong** for agents you run in production. Explain the failure the control would have caught.
- **Field gaps in the Agent Record** that stopped you from describing a real agent.

## Ground rules

- No runtime dependencies. The CLI must run on a plain Node.js 20 install.
- Every change to `gates/gates.json` needs a matching entry in `crosswalk/crosswalk.json`. Run `npm run crosswalk` to regenerate `crosswalk/crosswalk.md`; the tests fail if it is stale.
- Examples must stay fictional. Do not commit real company, person, site or customer data.
- Run `npm test` before opening a pull request. Add a test for any behaviour you change.

## Versioning

The schema carries `schema_version`. Until 1.0, minor versions may change fields; each change will be listed in the release notes with a migration note.
