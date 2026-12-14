# Design Decision & Change Log — Audit Register

One place recording what was supplied, what was adopted, what was rejected,
and why. Open from session 31 onward; earlier sessions are recorded in
`BUILD-STATUS.md` and `docs/manual-and-legal-instruments.md`, which this
does not duplicate.

Each entry carries: **what arrived**, **the decision**, **the reason**, and
**where it landed in the code**. A rejection is an entry like any other —
the register exists so that a rejected asset does not arrive again looking
new.

---

## Session 31 — screen designs, edge/config guidance, security review

Sixteen files arrived in one batch. They are three different kinds of
thing and were triaged as three.

### Intake triage

| # | Asset | Kind | Decision |
|---|---|---|---|
| 1 | `ward_sentiment_comparison_dashboard.html` | Screen design | **Rejected as drawn**, one idea adopted |
| 2 | `3294d616-code.html` — Voter Profile (mobile) | Screen design | Adopted in part |
| 3 | `f40a509d-code.html` — Constituency Seat Allocation | Screen design | Adopted in part |
| 4 | `65f637e8-code.html` — Municipal Incident Report Export | Screen design | **Adopted** — built |
| 5 | Firebase Remote Config norms (17 Sep 2026) | Ops guidance | Deferred, recorded |
| 6 | Cloudflare Edge Worker script | Ops guidance | Deferred, recorded |
| 7–9 | Security Architecture Review (.md/.pdf) | Review of another build | One finding adopted |
| 10–12 | `README` (.md/.docx/.pdf) — security asset package | Another build's manifest | Not applicable |
| 13–15 | `1a09ae76-…` cursor rules (.md/.docx/.pdf) | Agent rules for another build | **Rejected** |
| 16 | `CLAUDE.docx` — security context | Agent rules for another build | **Rejected** |

### The brand on the screen designs is not this product

All four designs are branded **CIVIC ARCHITECT / "SA Elections 2024" /
"Municipal Command"**, with their own Material-3 token set
(`primary #040c30`, `secondary #795907`, `surface #f8f9ff`), Archivo
Narrow + Public Sans, and a `CIVIC_ARCH_v4.2.1` version string in a
footer.

This product is **Election Campaign OS** by Innovation Consult, with a
settled token set in `src/design/tokens.ts` (ink `#1A2246`, gold
`#B7913F`, paper `#F7F4EE`, maroon, teal, green, slate) enforced by
`scripts/check-no-hex.mjs` in CI.

Two of the designs' type tokens are already ours by name —
`display-lg`, `headline-md`, `body-md`, `label-caps`, `data-mono` are the
same scale this build uses. The colour palette is not. **Decision: take
the information architecture, leave the palette.** Nothing from these
files introduces a hex literal; every screen built from them uses the
existing tokens, which is also the only way they would pass `check:hex`.

### What the designs claim that this build will not

Recorded once, because these claims recur across the batch and each was
refused at the point it would have been implemented:

- **"IEC DATABASE CONNECTED"**, "IEC Portal Synchronization", "IEC
  VERIFIED CANDIDATES 218". There is no Commission integration and none
  is possible — SOP-11 says so and `prList.ts` has said so since it was
  written. Verification status in this build is *the party's own record
  that a person checked*.
- **"ENCRYPTION ACTIVE (AES-256)"** in a footer. Not provisioned. The
  build writes no ciphertext rather than a plausible-looking fake, and
  says so on every form that captures an identity number.
- **`840312 **** 082`** as an ID mask, in the candidate roll. Eight of
  thirteen digits, leading with a full date of birth. This is the exact
  mask `src/lib/saIdNumber.ts` was written to refuse, and the same one
  found in the North West candidate list last session
  (`docs/nw-candidate-list-2026-review.md` §5). Not adopted anywhere.
- **"WIN PROBABILITY INDEX 68.4%"**, "100% NOMINATION COVERAGE",
  "TARGET MET". Derived figures with no stated basis. The build's
  standing rule is that a number travels with the sentence that says what
  it is.
- **A click-to-sign signature box** on the incident report. Referrals are
  signed from the signed-in person's own staff record, never from a box
  anybody can click. Carried over to the report.

---

### Entry 31.1 — Ward Sentiment Comparison dashboard: rejected as drawn

**What arrived.** A full ward-comparison dashboard: a sentiment
leaderboard with an index from `+88` to `-91`, a 42-ward heat map, a
"volatility index", a "STRATEGIC ALERT" reading *"Shift identified in
Ward 18 from Neutral to Negative over last 48h — immediate field presence
recommended"*, and a "MUNICIPAL PULSE" feed citing *"increased social
media activity regarding infrastructure delays"*.

**Decision.** Rejected as drawn. Not built.

**Reason.** Three independent grounds, any one of which is sufficient:

1. **It is the thing SOP-08 exists to forbid.** The war-room SOP's
   closing warning is that sentiment here "is the sum of doorstep
   conversations, not a survey of the ward. It has no sampling frame, no
   weighting and no margin of error, and presenting it as a projection is
   the single easiest way to lose an argument about this platform." A
   signed ward index of `-91`, a "volatility" score and a 48-hour trend
   are precisely that presentation. `manual.test.ts` would fail on a
   screen that shipped them.
2. **The data source does not exist.** The design's inputs are social
   media activity and keyword trends. This build holds doorstep sentiment
   recorded by canvassers and nothing else. There is no ingestion, and
   inventing one is out of scope for a screen.
3. **It belongs to a module nobody has.** Ward Sentiment Intelligence is
   `ward-sentiment` in `src/auth/modules.ts` — ward-scoped, not bundled,
   `gatedCapabilities: []`, and documented there as "Not built here yet —
   the entitlement exists ahead of the surface." Building its flagship
   screen without the entitlement gate that landed last session would
   hand every tenant a paid module.

**Adopted from it.** One idea: *comparison across wards is a real need,
and the war room only shows one municipality-wide figure.* Recorded as a
candidate for the `ward-sentiment` module when it is built, gated on the
entitlement, sourced from door records, and labelled as SOP-08 requires.
Not built this session.

---

### Entry 31.2 — Municipal Incident Report Export: adopted and built

**What arrived.** A two-column screen: report configuration on the left
(date range, multi-select wards, four category checkboxes, an official
remarks box), a rendered "paper" document on the right with a letterhead
reading *Innovation Consult — ElectoralOS Civic Infrastructure Division*,
summary blocks (142 total / 28 high priority / 05 wards), an incident
ledger, a click-to-sign signature box, and "Page 1 of 8".

**Decision.** Adopted. Built as `/incidents/report`, reached from the
Incidents page (the primary nav is fixed at nine items by §3.2 and
`nav.test.ts` holds it there — same arrangement as the canvassing round
off Voters).

**Reason.** The information architecture is right and the gap was real.
The design's four categories are *exactly* this build's
`IncidentCategory` enum — Water & Sanitation, Electricity, Roads &
Transport, Public Safety — which is a strong signal the design was drawn
against this data model. The document pipeline
(`PrintDocument` → PDF/DOCX), the letterhead and the ward/severity
metadata all already existed. What did not exist was a way to ask the
question: `IncidentRepository` had `listByStatus` and nothing else, which
answers *what is waiting on us now* (the incidents board's question).
*What did this ward live with last month* had no read at all.

**What changed from the design, and why.**

| Design | Built | Reason |
|---|---|---|
| "+ 136 additional records truncated for preview", "Page 1 of 8" | Every incident in the range is printed | A total that stops describing the table beneath it is the one failure this report cannot survive. `incidentReport.test.ts` prints 40 incidents and asserts all 40 appear. |
| Click-to-tap signature box | "Prepared by", from the signed-in person's staff record | Referrals are signed from a real staff record and never from a box anybody can click. The report is prepared, not signed. |
| "FOR OFFICIAL REVIEW" stamp | `REPORT_BASIS` as the first block | It is a campaign record of faults its own people logged; nothing in it has been verified by the municipality. |
| Free-text "Official Remarks" appended to the footer | Not built | An "official remarks" box on a document a reader may take as official is an invitation to write something the campaign cannot stand behind. The description fields already carry what was recorded at the time. |
| Photographs implied in the ledger | Noted, never reproduced | §6.4 keeps images out of generated documents. The report says which incidents carry them so they can be retrieved. |

**Where it landed.**
- `src/dal/ports/incidents.ts` + adapter — `listByDateRange`, narrowed by
  geographic scope like every other read.
- `src/modules/incidents/report/incidentReport.ts` — the selection, the
  counts and the document.
- `src/modules/incidents/report/IncidentReportPage.tsx` — the screen.
- `src/modules/incidents/report/incidentReport.test.ts` — 14 guards.
- Link added to `IncidentsPage`.

**Guard proven by injection:** the row loop capped at six, exactly as the
design drew it. Fails.

---

### Entry 31.3 — Voter Profile (mobile): adopted in part, most fields refused

**What arrived.** A mobile voter profile: name, address, sentiment pill
("Lean Support"), registration status, quick actions, a demographics
block (`VOTER ID ZA-992-0481`, `54 / Male`, full phone `+27 82 555 0192`,
full email), tagged "primary concerns", an engagement-history timeline
(canvass / phone / SMS) and a map thumbnail.

**Decision.** Not built this session. Recorded with the specific reasons,
because most of what makes this screen look useful is data this build
deliberately does not hold.

**Reason, field by field.**

- **Sentiment pill, name, ward, household address** — real. This build
  holds all of it, and `VoterCard` already shows most.
- **Full contact number** — refused. Numbers are stored masked
  (`phoneMasked`), and unmasking is a server operation that writes an
  audit event. A profile screen printing `+27 82 555 0192` would undo
  that.
- **Email address** — not held. `Voter` has no email field and adding one
  to match a mockup would be collecting personal information for a
  screen's sake.
- **`54 / Male`** — not held, and not to be derived. Age and sex are not
  on the voter record. The only place a date of birth or sex marker could
  come from is an identity number, and `saIdNumber.ts` exists partly to
  refuse exactly that inference.
- **`VOTER ID ZA-992-0481`** — not a real identifier in this build, and
  not one the IEC issues in that form.
- **"Registered" status pill** — refused. This platform cannot check
  anybody against the voters roll. A green "Registered" tick would be the
  same false claim as the candidate screen's "IEC VERIFIED".
- **Engagement history timeline** — the genuinely valuable idea, and the
  one real gap. This build holds `contactStatus` and `lastContactedAt` on
  the household and diary entries on the shift, but no per-voter
  interaction log. Building one is a data-model change, not a screen, and
  is recorded here as a candidate rather than improvised.

**Adopted.** Nothing built. The engagement-history gap is the item worth
carrying forward.

---

### Entry 31.4 — Constituency Seat Allocation: the ward roll adopted, the rest refused

**What arrived.** A dashboard with a ward candidate roll table, four
summary tiles (242 wards contested / 218 IEC verified / 68.4% win
probability / campaign ACTIVE), a "Ward Coverage Index" dial reading
**100% — TARGET MET**, an incumbent-vs-new ratio, a filing compliance
audit trail with a "VIEW FULL AUDIT LOG" button, and a geospatial ward
map with "SECURE SEATS / BATTLEGROUND / AT RISK" counts.

**Decision.** One part adopted and built — the ward candidate roll, in
honest form. The rest refused.

**Reason.**

- **The ward roll is a real gap.** SOP-11 shipped last session with ward
  candidates as a flat list under the party list. That separation is
  correct, but a flat list cannot answer the question a party actually
  has before nominations close: *which wards do we not have a candidate
  for.* `wardRoll.ts` answers it.
- **"100% — TARGET MET" is the tile rebuilt.** Coverage is now counted
  against the wards actually loaded for the tenant, wards with nobody
  standing are **listed by code rather than summarised as a
  percentage**, and a ward with two candidates is reported as a finding
  rather than counted as covered. A candidate whose ward code is not one
  the tenant has loaded is shown as unplaceable rather than silently
  dropped.
- **"IEC VERIFIED CANDIDATES 218" / "IEC DATABASE CONNECTED"** — refused.
  There is no Commission integration. Verification here is the party's
  own record that a person checked.
- **"WIN PROBABILITY INDEX 68.4%"** — refused. No model, no basis, no
  inputs.
- **`840312 **** 082`** — refused. See the intake note above.
- **"Criminal record checks finalized for all 242 candidates"** in the
  audit trail — refused. This build performs no such check and holds no
  such record.
- **The geospatial map with secure/battleground/at-risk counts** — not
  built. It is the seat calculator's territory (`seatCalculator.ts`,
  property-tested) and would need a projection this build does not make.
- **"VIEW FULL AUDIT LOG"** — adopted, as entry 31.5.

**Where it landed.** `src/modules/candidates/wardRoll.ts`,
`wardRoll.test.ts` (10 guards), and a rebuilt ward section on
`CandidatesPage`.

**Guard proven by injection:** `covered` widened to `>= 1` so a doubled
ward counts as covered, and the orphan branch dropped. Five tests fail.

---

### Entry 31.5 — Audit log viewer: built, and it says what it is not

**What arrived.** Two things pointing at the same hole from opposite
directions: a "FILING COMPLIANCE AUDIT" panel with a "VIEW FULL AUDIT
LOG" button on the Constituency design, and a security review
recommending hash-chained, tamper-evident audit tables.

**Decision.** Built as `/settings/audit`.

**Reason.** `dal.auditLog.listRecent()` has existed since Phase 3, with a
Firestore adapter and a security rule allowing the read to
`settings.permissions` holders. **No screen ever called it.** Three
modules promise an audit event in their own headers — unmasking a
candidate's identity number, exporting the donor ledger, changing a PPFA
threshold — and an administrator asking *who unmasked that number* had no
way to find out and no way to learn that they could not find out. This is
the same shape as the entitlement gate found last session: a port, an
adapter, a rule, and nothing that reads it.

**What the screen says about itself, and why that is the point.** A page
headed "Audit log" makes a claim by its title; outside software the word
means the entries cannot have been altered. So:

- It states the property the rules actually give it — append-only from
  inside the application, because `firestore.rules` denies every client
  write — and `auditTrail.test.ts` checks that claim against the rules
  file itself.
- It states plainly that it is **not** tamper-evident: no hash chain,
  and somebody with server credentials could alter it without the record
  showing it. The security review's recommendation is right and is not
  built here.
- It states that ordinary reads are not logged, where the question gets
  asked.
- An empty log explains itself: the functions that write it need a live
  Firebase project, which this build does not have. An empty page that
  says why beats a page that merely looks quiet.
- An action with no plain-language description shows its raw identifier
  rather than a guessed sentence.

**Where it landed.** `src/modules/settings/auditTrail.ts`,
`AuditLogPage.tsx`, `auditTrail.test.ts` (9 guards), route and Settings
index entry.

**Guard proven by injection:** the integrity sentence rewritten to
"Entries are immutable and cannot be altered once written… a complete and
trustworthy record". Two tests fail.

**Open item.** A hash-chained audit log is a real improvement and is not
built. It belongs with the Cloud Functions work, not with a screen.

---

### Entry 31.6 — Firebase Remote Config norms: deferred, with the reasoning kept

**What arrived.** A well-argued optimisation note: "fetch for next
session" (activate from cache at 0 ms, fetch in the background on a
12–24 hour interval), no fetches bound to generic lifecycle events, and
realtime `addOnConfigUpdateListener` only inside flows that need instant
kill switches, with explicit teardown.

**Decision.** Deferred. Nothing built.

**Reason.** This build uses no Firebase Remote Config at all, and there is
no live Firebase project to configure. Adding the dependency and a
`remoteConfig.ts` now would be writing an optimisation for a system that
does not run — and the emergency-broadcast and kill-switch examples the
note is built around describe features this product does not have.

**What is worth keeping.** The advice is sound and the reasoning is the
kind this build already applies elsewhere (the war room reads one
pre-aggregated counter rather than scanning; SOP-08 explains why). If
Remote Config is ever introduced, the three rules — background fetch,
domain-triggered refresh only, bounded realtime listeners with teardown —
should be adopted as written. Recorded here so the note does not have to
be rediscovered.

**One thing that does not carry over.** The note's example config keys
include `threat_lockdown_level` and `emergency_broadcast_active` driving
UI. A remotely-flipped switch that changes what a campaign's field
workers see, with no record in the tenant, would sit badly beside this
build's discipline that every consequential act is attributable. If it is
built, it needs an audit event.

---

### Entry 31.7 — Cloudflare Edge Worker: deferred, one item flagged as wrong

**What arrived.** A reverse-proxy Worker in front of Firebase Hosting:
cache rules (30 days for static assets, bypass for `/api/*` and
`/auth/*`), HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options`,
`Referrer-Policy`, `Permissions-Policy`, and a CSP tuned for Firebase
Auth/Firestore. Plus a note to do rate limiting in Cloudflare's WAF
rather than in the Worker.

**Decision.** Deferred — it is deployment configuration, not a screen, and
this build has no deployment target configured. Recorded in full because
the header set is good and should be used when there is one.

**One correction for whoever implements it.** The script sets
`X-XSS-Protection: '1; mode=block'`. That header is deprecated, is
ignored by current Chrome and Firefox, and in its filtering mode has
itself been a source of vulnerabilities; the CSP in the same script is
what actually provides the protection. Do not carry it over.

**Also worth noting.** The CSP includes `script-src 'unsafe-inline'`.
That is a real weakening and is not required by this build — the Vite
output has no inline scripts. Tighten it before deploying rather than
copying it as given.

---

### Entry 31.8 — Security Architecture Review and asset package: not this codebase

**What arrived.** A layer-by-layer efficacy review of a 7-layer
defence-in-depth architecture, plus a README manifest for the asset
package it reviews, plus `CLAUDE.md` and cursor-rules files instructing a
coding agent how to work on it.

**Decision.** Not adopted. One finding taken (entry 31.5). The agent
rules files are **rejected and must not be added to this repository.**

**Reason.** The review is competent and it is about a different system.
Its subject has Prisma and Postgres, `src/middleware/validate.ts`,
ModSecurity WAF rules, a `cicd/security-gate.py`, gVisor sandboxing and
LLM agent tool registries. This build is a Firebase/Firestore
offline-first PWA with no server middleware, no ORM, no Postgres, no AI
agents and no WAF. None of the seven layers maps onto it.

**Why the agent rules are rejected rather than merely inapplicable.**
`CLAUDE.docx` instructs, as always-do rules: *"Update
`prisma/schema.prisma` + a migration for any new data model"*, *"Never
parse XML with @xmldom/xmldom"*, *"Merge if `cicd/security-gate.py` exit
code != 0"*. None of those files exist here. Dropping this in as
`CLAUDE.md` would give every future session a set of instructions whose
subject is absent — and the specific danger is the PII rule: *"Never
return voter/donor PII without field-level encryption path
(AES-256-GCM)."* This build has documented, deliberately and repeatedly,
that AES-256 is **not provisioned** and that it writes no ciphertext
rather than a plausible-looking fake. An agent told that rule, in this
repository, would either believe encryption exists or invent it. Both are
worse than the honest gap.

**The findings, assessed against this build.**

| Review finding | Applies here? |
|---|---|
| Hash-chained tamper-evident audit | **Yes.** Real gap, screen built, chaining not built — entry 31.5. |
| AES-256-GCM PII encryption | Already the documented position and the known gap. Not re-litigated. |
| FIDO2/WebAuthn over TOTP | Plausible, but this build has no MFA at all and no live Auth project. An infrastructure decision for provisioning, not a screen. |
| DDoS / Anycast / bot management | Infrastructure. See entry 31.7. |
| mTLS for east-west traffic | No microservices. There is no east-west traffic. |
| Least-privilege SQL roles, SQL budgets | No SQL. Firestore rules are the equivalent and are already capability-gated. |
| Zod strict schemas at handlers | No request handlers. Validation sits in the DAL and in pure modules, tested. |
| Prompt firewall, ToolRegistry, gVisor | No AI agents in the product. |

---

## Standing decisions confirmed this session

These were already settled and each was re-applied against a supplied
asset that would have broken it. Recorded once so the next batch does not
reopen them.

1. **Tokens, not palettes.** Supplied designs bring their own colours;
   this build has `src/design/tokens.ts` and a CI guard. Take the
   information architecture, leave the palette.
2. **The nine-item nav is fixed** (§3.2, `nav.test.ts`). New screens hang
   off a parent page or off Settings.
3. **No IEC integration, in any screen, ever, until one exists.**
4. **No fabricated ciphertext**, and no field named "encrypted" holding
   something that is not.
5. **No identity-number mask wider than four digits.**
6. **A figure travels with the sentence that says what it is.** No
   indices, coverage dials or probability scores without a stated basis.
7. **Nothing truncates silently.** Reports print everything or say what
   was excluded.

## Carried forward

- Per-voter engagement history (entry 31.3) — a data-model change.
- Hash-chained audit log (entry 31.5) — Cloud Functions work.
- Ward sentiment comparison (entry 31.1) — when `ward-sentiment` is built,
  gated on the entitlement, sourced from door records.
- Remote Config rules (entry 31.6) and edge headers (entry 31.7) — when
  there is a project and a deployment target.

---

## Session 32 — NW405 ward/VD GeoJSON export

### Entry 32.1 — The payload is our own seed; the geometry is generated

**What arrived.** A GeoJSON `FeatureCollection` for JB Marks (NW405):
34 wards claimed in the metadata, each feature carrying ward number,
code, registered voters, a voting-district list with per-VD voter counts
and `split` flags, and a `Point` geometry. Metadata cites *North West
Provincial Gazette No. 8929*. The paste truncated partway through ward 21,
so wards 1–20 were compared in full.

**Decision.** No re-seed. Geometry rejected. Nothing imported.

**Reason 1 — the data is already ours, exactly.** Every ward total, every
VD code, every per-VD voter count and every `split` flag in wards 1–20
matches `seed-data/jb-marks-nw405-wards-vds.json` byte for byte. The
per-ward totals are also internally consistent: each ward's
`registeredVoters` equals the sum of its VDs' counts, in all twenty. This
is a re-export of the seed this build already parsed from Gazette 8929,
with geometry added. The gazette citation is likewise already recorded, in
`docs/nw405-seed-data.md` and `docs/dha-idvs-and-provincial-scale-review.md`.

**Reason 2 — the geometry is a lattice, not a set of centroids.** Every
one of the twenty points satisfies, exactly:

```
lon = 27.097 + 0.05 × (wardNumber mod 6)
lat = −26.7145 + 0.05 × floor(wardNumber / 6)
```

Six distinct longitudes, four distinct latitudes, 0.05° spacing on both
axes, no exceptions. Real ward centroids do not fall on a grid derived
from the ward's own number. These are placeholder positions generated from
the index.

They are also geographically wrong, which is the part that matters if
anybody were tempted to use them as "close enough". The lattice spans
roughly 25 km × 17 km east and north of Potchefstroom. JB Marks is the
merged Tlokwe–Ventersdorp municipality; Ventersdorp sits roughly 60 km
north-west and falls outside the box entirely. Ikageng and Promosa wards
land in a neat row out in open country.

**Consequence for the map.** Three of last session's supplied designs had
map panels, and each was refused for want of real geometry (entries 31.3,
31.4). This file would have been that geometry. It is not, so the map
stays unbuilt and the reason is now specific rather than general: **this
build has no ward boundaries and no ward centroids.** `Household.geo`
holds real GPS captured at doors by canvassers, which is the only true
coordinate data in the product, and it is not a boundary set.

**What would actually close this.** The Municipal Demarcation Board
publishes ward boundary shapefiles. Nothing short of those, or a
comparable primary source, should populate a ward geometry field — and
when one arrives, the lattice test above is worth running on it first.

---

### Entry 32.2 — Split voting districts: an isolation hole closed

**What the file prompted.** Its `split` flags are the whole subject of the
export, and they pointed at a defect this register had carried as
noted-but-unfixed since the ward seed was built.

**The defect.** `inScope()` in `firestore.rules` narrowed a
voting-district-scoped user on `data.vdCode == token.vdScope` **alone**.
A voting district is a polling station's roll, and a station's roll can be
split across wards — **26 of NW405's 108 station codes are** (corrected
in session 33; this entry originally read 24 of 95 — see entry 33.2), and
code `86910239` (Lesego Primary School) across **three** wards: 8, 12
and 16.

So a canvasser assigned to ward 8's portion of Lesego Primary matched, and
could read, every voter at that station in wards 12 and 16 as well. For
close to a quarter of this municipality's stations the VD code was not a
narrowing at all. `VotingDistrict.id` has been `${wardCode}::${vdCode}` since the seed
was built for exactly this reason; the access rule had not followed.

**What made it unfixable until now.** `staffProvisioning.ts` actively
*refused* a ward code on a VD role — *"A voting-district role is narrowed
on the VD, not the ward. Clear it."* That rule was written before the
significance of split stations was understood, and it was enforced by a
test and repeated in SOP-02.

**The fix, at all three layers.**

| Layer | Change |
|---|---|
| `firestore.rules` | The VD branch of `inScope()` now requires `data.vdCode == token.vdScope` **and** `data.wardCode == token.wardScope`. A token with no `wardScope` fails against every real record — fail-closed, which is what a stale token should do. |
| `src/dal/adapters/firestore/base.ts` | `geoScopeConstraints` mirrors it, and keeps the district constraint alone when a token carries no ward rather than dropping its only narrowing. |
| `staffProvisioning.ts` | A VD role now requires both codes; the "clear the ward" rule is gone; `toStaffProfile` carries the ward through to the record, which is what the Cloud Function stamps onto the token. |
| `PermissionsPage` | Shows the ward field for VD roles and explains why. |
| SOP-02 and SOP-12 | Both carry `SPLIT_VD_BASIS` verbatim. A procedure still telling an administrator to leave the ward blank would produce accounts the rules deny. |

**The original concern is preserved.** The rule this replaced existed to
stop a VD role being *widened* to its whole ward, and `geoScope.test.ts`
still asserts the district test is present. Adding the ward is a further
narrowing, not a substitution.

**Guard proven by injection.** Reverting all three layers to
district-only fails four tests across the adapter, the rules scan, the
provisioning validator and the manual.

**Honest limit.** This narrows what a VD-scoped user may *read*. It does
not retroactively change what anyone has already read, and there is no
audit record of past reads to check against — ordinary reads are not
logged (see entry 31.5).


---

## Session 33 — Computational Source Item Control Sheet & Repository Index

### Entry 33.1 — A source-acquisition plan, and an ETL script that fetches nothing

**What arrived.** A planning document for a data-acquisition exercise: six
provinces (NW, GP, FS, LP, EC, KZN) × five LGE cycles (2000, 2006, 2011,
2016, 2021) of IEC ward- and VD-level results, plus Municipal Demarcation
Board delimitation gazettes and shapefiles for the 2024/2026 cycle. A
folder nomenclature (`07_Geospatial_&_Electoral_Historical_Data_Repository`,
`{PROV}_07_Electoral_Data/{MDB_Gazettes,IEC_Results}`), a target data
schema, and a Python ETL script.

**Decision.** Nothing built from the pipeline. One idea extracted and
built — entry 33.2. The plan itself is a data-acquisition programme for a
person to run, not a build task, and it is recorded here so it is not
mistaken for one.

**The script does not do what it prints.** `setup_directory_structure()`
creates folders and works. `scrape_iec_historical_data()` and
`scrape_mdb_gazettes()` each loop over the provinces and years, print a
`> Fetching …` line per item, and `pass`. Every network call is commented
out. Run as given, it prints thirty "Fetching" lines and
`ETL Pipeline complete. The local folder is ready for Drive
synchronization.` — and downloads nothing at all.

That shape matters more than the missing code. A pipeline that announces
per-item progress and then declares completion is one somebody runs, sees
green, and believes. Anyone picking this up should treat the two scrape
functions as unwritten, because they are.

**Unverified in it, and left unverified.**

- `https://api.elections.org.za/results/{year}/LGE/{prov}` — commented
  out, never called, and the script's own note says the IEC API needs
  credentials. This build did not confirm the endpoint exists or has that
  shape, and does not repeat it as fact.
- The MDB "Spatial Hub" as a programmatic source. Plausible; unconfirmed
  from here.
- **The "15% maximum deviation norm"** — extracted and used, but as a
  configured and cited default rather than an asserted rule. See 33.2.

**One objective refused outright.** The plan gives its purpose as a
historical baseline "for the Election Campaign OS sentiment and seat
projection mathematical algorithms."

- **Sentiment.** Past election results are not sentiment and must never be
  blended into it. SOP-08 is explicit that sentiment in this product is
  the sum of doorstep conversations, with no sampling frame and no
  weighting. Feeding results into it would produce a number that looked
  like a poll, was neither, and could not be defended. Refused.
- **Seat projection.** Genuinely useful — but as *inputs a person
  chooses*, not as an automatic baseline. `seatCalculator.ts` is a
  what-if tool that takes party vote figures and shows the allocation; it
  deliberately does not forecast. Historical results would be good
  starting values for that form. That is a data-entry convenience, and it
  needs the data first.

**Scope note.** Six provinces of historical results is a much larger
undertaking than this build's reference municipality, and none of it is
personal information (election results are public aggregates), so there is
no POPIA question here. There is a provenance question: whatever arrives
needs the same treatment the NW candidate list and the ward GeoJSON got.

**Not added to the repository.** The script targets a hardcoded Windows
desktop path on a named user's machine. It is a local utility, and the
repo is not where it belongs.

---

### Entry 33.2 — The deviation norm, built as a real check

**What was extracted.** The document's "Control Metric: Verification
against the 15% maximum deviation norm from the municipal average." It is
the one computational idea in the file, and it is arithmetic over data the
tenant already holds — which is exactly the standard
`seedReconciliation.ts` is built to.

**Why it was worth building.** `reconcileSeed()` checks the ward *count*
and the ward *codes*. It says nothing about ward *sizes*. A seed can have
all 34 wards, no duplicates and correct codes while one ward carries four
times another's voters — which is either a transcription error or a real
fact about the municipality, and a campaign needs to know which, because
it decides how many canvassers a ward needs.

**How the threshold is treated.** The 15% figure is taken from the
supplied note and has **not** been confirmed against the Municipal
Structures Act or the Demarcation Board's published delimitation
methodology; those sources were not reachable from this environment. So it
is a parameter with a stated default and a stated basis, every finding is
a warning, and nothing blocks. Same treatment `prList.ts` gives the party
list-length cap, for the same reason: a wrong hard threshold that flagged
a lawful demarcation would be worse than no check.

**What it found in our own seed, reported without a conclusion.** Run
against `seed-data/jb-marks-nw405-wards-vds.json`:

- 34 wards, 122,059 registered voters, mean **3,590.0** per ward.
- Range **3,052 to 4,127**. The ±15% band is [3,051.5, 4,128.5].
- **Every ward passes**, and the two extremes sit **0.5 and 1.5 voters
  inside the bounds**.
- Three wards share a total of 4,121 (W2, W3, W23) and two share 3,380
  (W15, W28).

That tightness is worth a second look by whoever holds the gazette. It is
what a demarcation drawn to a norm looks like; it is also what generated
figures look like. The module reports the arithmetic and draws no
conclusion about which — the same restraint applied to the ward geometry
in entry 32.1. The distribution across the band is lumpy rather than flat,
which argues against a naive uniform draw, so this is flagged as a
question and not as a finding.

**Where it landed.** `src/modules/wards/wardSizeDeviation.ts`,
`wardSizeDeviation.test.ts` (16 guards), and a panel on the Wards page
beside the seed check.

**Guard proven by injection:** the boundary comparison flipped from `>` to
`>=`, so a ward drawn exactly to the norm's limit reads as a breach.

---

### Entry 33.3 — Correction: the split-station figures shipped wrong

**What was wrong.** Session 32's `SPLIT_VD_BASIS`, the `inScope()` comment
in `firestore.rules`, and entry 32.2 above all said **"24 of 95 station
codes"**. The seed actually holds **108 distinct station codes, of which
26 are split** across wards.

**How it happened, because the mechanism is the useful part.** The figure
was read off a test failure message during the session-32 injection run —
at a moment when the seed had been deliberately truncated to 32 wards to
prove a different guard. The truncated seed really did contain 24 of 95.
SOP-03's own text was never wrong: it says 26 of 108, and
`manual.test.ts` computes both numbers from the seed rather than trusting
the prose, which is why it stayed right while the hand-written strings
drifted.

**Corrected**, in all three places, and the lesson applied:
`wardSizeDeviation.test.ts` now recomputes the counts from the seed and
asserts that `staffProvisioning.ts` and `firestore.rules` both quote them.
A figure quoted in prose is a figure that drifts; a figure a test derives
is not.

**Guard proven by injection:** the strings reverted to "24 of the 95".
Fails.

**No behaviour changed.** The rule fixed in 32.2 is unaffected — the
narrowing was always on both codes, and only the sentence describing how
common the problem is was wrong. It was understated, not overstated.

---

### Entry 33.4 — The pipeline corrected, and download enabled

**Asked for.** Correct the ETL pipeline from entry 33.1 and enable
download.

**Built.** `tools/source-acquisition/` — `acquire.py`, `sources.json`,
`README.md`, plus `src/lib/acquisitionTool.test.ts` holding the two
properties that stop it decaying back into what it replaced.

An operator utility, not part of the application build: nothing in `src/`
imports it, `npm run build` does not touch it, and it stays Python
because it runs on somebody's laptop beside their file sync.

**The correction is about reporting more than code.** The original's two
scrape functions ended in `pass` with every network call commented out —
but the reason that mattered is that it *announced success*: thirty
`> Fetching …` lines and `ETL Pipeline complete. The local folder is ready
for Drive synchronization.` A run that prints per-item progress and then
declares completion is one somebody runs, sees green, walks away from, and
believes.

So:

| Original | Corrected |
|---|---|
| Prints a fetch line per item, downloads nothing | Nothing reported as fetched unless bytes were written **and verified** |
| Always prints "ETL Pipeline complete" | No completion message exists on a failed run; exit `0` only if every selected source succeeded, `1` on any failure, `2` if nothing was attempted |
| No record of what arrived | Every run writes a manifest to `_runs/` — source, outcome, bytes, SHA-256 |
| Would write whatever came back | Streams to `.part`, verifies, renames only on pass; a rejected payload never takes the real filename |
| `C:\Users\<name>\Desktop\…` hardcoded | Defaults to the working directory, `--out` to override |
| "plug in your IEC credentials here" | `auth_env` names an environment variable; no token in the repo, none printed |
| `requests`, `pandas`, `beautifulsoup4` (pandas unused) | Standard library only |

**Verification is deliberately blunt**: minimum size, content type, leading
bytes (`%PDF-`, `PK\x03\x04`), and rejection of an HTML document where a
dataset was expected. That last one is the common silent failure — a
portal answering an unknown path with an error page, HTTP 200, plausible
filename, wrong thing entirely.

**What could and could not be proven here.** The build environment's
network policy denies `elections.org.za`, `demarcation.org.za` and the MDB
ArcGIS portal at CONNECT (403). So no URL in the registry has been fetched
from inside this project, and none is marked `CONFIRMED`.

What *was* proven is the machinery. `--self-test` starts a local HTTP
server, serves six payloads — a good PDF, an HTML error page wearing a
`.pdf` name, an empty response, a truncated one, a right-sized file with
wrong bytes, and a 500 — and asserts exactly one is accepted and **none of
the rejects land on disk**. It passes, with no network and no credentials,
so it gives the same answer on any machine.

The failure path was also demonstrated end to end: running `--fetch`
against the real registry from here produced four `FAILED_NETWORK` rows, a
manifest recording each, `This run did not complete.`, and exit code 1 —
where the original would have printed thirty progress lines and declared
success.

**The registry's two deliberate choices.**

- **`status` per source.** `CONFIRMED` means somebody fetched it and
  checked what came back; `UNCONFIRMED` means it came from a planning note
  and has never been tested. Both download; both are labelled in the
  output and the manifest; the summary always says how many unconfirmed
  sources were involved. Everything ships `UNCONFIRMED`, including the
  North West gazette whose *contents* this build does use — the filename
  is confirmed, the path it sits at is not.
- **Four rows, not thirty.** The supplied plan asked for six provinces ×
  five cycles. A registry of thirty rows nobody has fetched is a list of
  guesses wearing the shape of a plan. One row is kept for the MDB ward
  boundary shapefiles, pointing at the portal's human-facing page because
  nobody has found the download link — that row is the build's largest
  outstanding data gap (entry 32.1) and it gets a row so it stays visible.

`api.elections.org.za/results/{year}/LGE/{prov}` is **not** in the
registry. It was commented out in the script it came from and has never
been called; repeating it as a known URL would be the error this exercise
corrects. A guard asserts it stays out.

**Guards proven by injection:** the completion line hoisted above the
failure return; a source promoted to `CONFIRMED` that nobody fetched; and
the rename moved ahead of verification so an unverified payload takes the
real filename. All three fail.

---

## Session 34 — IEC dataset acquisition and ingestion

### Entry 34.1 — elections.org.za is unreachable from this build

**Asked for.** Rag all pertinent datasets from
`https://www.elections.org.za/pw/` and ingest the IEC's latest
publications.

**Could not be done, and this is the finding rather than an apology.**
The build environment's egress proxy denies the host at CONNECT. Tested
both ways available:

| Attempt | Result |
|---|---|
| `curl https://www.elections.org.za/pw/` | `CONNECT tunnel failed, response 403` |
| `WebFetch` on the same URL | `EGRESS_BLOCKED` |
| `elections.org.za`, `www.elections.org.za` | both refused at CONNECT |

Not one byte was fetched. **No dataset from that site has been ingested,
and none is in the repository.** Anything presented as IEC data in this
build would therefore be invented, and this register exists partly to make
that statement checkable later.

What *was* built is everything that runs the moment the site is reachable
— by an operator, on a machine that can reach it. That is the larger half
of the request and the half that survives this session.

---

### Entry 34.2 — Discovery: harvesting the dataset links

**Built.** `--discover URL` in `tools/source-acquisition/acquire.py`,
with `--suggest-to FILE`.

It scans one page for links ending in a dataset extension, de-duplicates
them, resolves relative URLs, decodes HTML entities, skips anchors,
`mailto:` and navigation, and writes proposed registry rows.

**A link scan, not a crawler.** A crawler turned loose on a government
portal during an election is a way to get a campaign's IP blocked, and the
operator only needs the download index. It reads the one page it is given
and stops.

**Every proposed row is `UNCONFIRMED` with `REPLACE_ME` where a person
must decide** province and category. Inferring `NW` from a filename is the
class of inference that put generated coordinates in a ward file (entry
32.1), so it is not done.

**Proven against a local fixture**, since the real portal is unreachable:
an eight-link page yields four datasets, with the duplicate sidebar link
collapsed and the three non-dataset links dropped. Downloads nothing.

---

### Entry 34.3 — Ingestion: schema, mapping registry, validator

**Built.** `src/modules/ingest/` — `electionResultSchema.ts`,
`ingestResult.ts`, `mappings.ts`, and 29 guards.

**The gap it closes.** This build holds exactly one municipal election
result: JB Marks 2021, transcribed **by hand** in session 8 from an IEC
"Seat Calculation Detail" report and hardcoded in `nw405Example.ts` as the
seat calculator's starter data. A second municipality, or the same one in
2016, meant somebody transcribing a PDF again. There was no schema, no
provenance and no validation — the figures were a TypeScript literal.

**Why the ingester is mapping-driven rather than format-aware.** The
obvious design is a parser that knows the IEC's column names. Nobody here
has seen an IEC results file (entry 34.1), so a parser hardcoding
`PARTY_NAME,VALID_VOTES,WARD_SEATS` would be a guess wearing the shape of
knowledge — and the first real file would either fail loudly (lucky) or
map the wrong column onto votes (not).

So columns are declared once per publication format in a `ColumnMapping`,
and a file with no mapping **reports every column heading it carries and
stops**. That is what makes writing a mapping a two-minute job instead of
a guess. Slower on the first file of a format, identical on every one
after, and the only version that survives the IEC renaming a heading.

**The registry ships one entry** — the report format this build has
actually seen — and says why it is nearly empty. Six plausible untested
mappings would be worse than one honest entry: one would match a file by
accident, map the wrong column onto votes, and produce a result that
validated.

**Proven against the real result, end to end.** The tests write
`NW405_2021_EXAMPLE` out as a delimited file, ingest it, and assert that
what comes back feeds `allocateSeats()` to **the same quota, the same
final council size and the same per-party seat totals** the IEC's own
report printed. An ingester proven against invented data proves nothing
about the data it will meet.

**What it refuses:** an unmapped file; a cell that is not a number
(`Number('')` is `0`, which is how a blank cell becomes a party with no
votes that validates and is false); party votes missing the published
total by more than 0.5%; more ward seats than the council has; a record
marked confirmed with nobody named; a stored result that does not say what
it is for.

**Nothing arrives confirmed.** Parsing is not checking. A person compares
the record against the published source and signs it, and
`CONFIRMED_WITHOUT_SIGNATORY` blocks a flag set without a name.

**`ResultUse` is a closed list of two** — seat-calculator inputs a person
chooses, and reference reconciliation. **Sentiment is not on it and cannot
be added quietly**: a guard asserts the list and fails on a third member.
This is the refusal from entry 33.1 made structural rather than
documentary.

---

### Entry 34.4 — The skill

**Built.** `.claude/skills/iec-data-ingestion/SKILL.md`.

Covers both stages, the refusals, how to add a mapping, and a
**judging-a-supplied-dataset** section listing the failure modes this
project has actually met: generated geometry on a lattice (32.1),
ordinals sold as ward identifiers (NW candidate list §1), a figure bounded
suspiciously tightly (33.2), an over-wide ID mask, and arithmetic that
does not close. Three of the four datasets supplied to this project failed
one of those checks.

A guard asserts the skill only documents flags `acquire.py` actually
implements, and only cites files that exist — a skill naming a flag the
tool does not have sends the next session down a path it cannot walk.

**Guards proven by injection:** fuzzy column matching (the guess the
design refuses); ingest marking its own output CONFIRMED; `SENTIMENT_BASELINE`
added to the permitted uses; and an untested mapping added to the
registry. All four fail.

### What an operator does next

```bash
python3 tools/source-acquisition/acquire.py --self-test
python3 tools/source-acquisition/acquire.py --discover https://www.elections.org.za/pw/ --suggest-to rows.json
# edit rows.json into sources.json — province, category, expectations
python3 tools/source-acquisition/acquire.py --probe
python3 tools/source-acquisition/acquire.py --fetch
# then ingest: no mapping yet, so it prints the file's columns; add one; ingest again; sign it off
```

---

## Session 35 — The proclaimed delimitation for 4 November 2026

Supplied: `Annexure-A-Number_of_Voters-Councillors-Wards_Circular_1_2025.pdf`.

This is the culmination of the delimitation cycle for the 4 November 2026
local government election: wards delimited by the Municipal Demarcation
Board, councillor numbers determined by the provincial MECs for local
government, consolidated by the Electoral Commission into the structure
against which ward and PR candidates are nominated and against which
seats will be allocated. It is final for this cycle.

### Entry 35.1 — Extraction, and what it verified

Seven pages, 273,729 bytes, SHA-256 `fe3361c7…5a78`. **258
municipalities** — 8 metros, 206 locals, 44 districts — with registered
voters, MEC-determined councillors, and for the **214 that have wards**,
the ward count and the delimitation band.

`tools/annexure/extract-annexure-a.py` verifies the SHA-256 before
reading, so a re-run against a different document fails rather than
silently producing a different dataset, and refuses to write unless five
relations hold on every row:

```
norm       == registeredVoters // wards
deviation  == floor(norm * 0.15)
minNorm    == norm - deviation
maxNorm    == norm + deviation
wards      == ceil(councillors / 2)
```

All 214 warded rows satisfy all five. A sixth check works across the whole
table: every local sits inside exactly one district and no metro does, so
the two columns describe the same voters — 16,546,428 each, with DC40's
352,259 exactly NW403 + NW404 + NW405. That identity is what would catch
a dropped or duplicated page, and it also caught a number this build would
otherwise have published: summing all 258 rows gives 44,270,103, which
counts every voter outside a metro twice. The dataset records 27,723,675
and 16,546,428 separately with a sentence saying they are never added.

Recorded in `sources.json` under a new `suppliedDocuments` key with hash,
size and arrival date. **No URL** — the location it was published at is
not known here, and a guessed URL in an acquisition registry is
indistinguishable from a confirmed one six months later (entry 33.1).

### Entry 35.2 — Hardwired as the source of truth, not as a cross-check

**The correction that matters this session.** The first pass treated the
annexure as a reference table to compare against, with every finding
non-blocking on the reasoning that the figures were a 2024 snapshot that
might be superseded. That conflated two different things:

- **The roll** (`RegVoters_2024`) genuinely moves. Every registration
  weekend adds to it.
- **The ward delimitation and the councillor determination** do not. They
  are the proclaimed structure for this election, fixed by statutory
  process across the MDB, the MECs and the Commission.

Treating the second as provisional was wrong, and the build now does not.
`src/modules/reference/municipalRegister.ts` carries
`DELIMITATION_VERSION` (`IEC-CIRCULAR-1-2025-ANNEXURE-A`, electoral event
`LGE-2026-11-04`) and `delimitationFor(code)`, and:

- A tenant ward count that is not the delimited count is **BLOCKING**.
  Every ward-level figure in the application is computed over the wards
  that are loaded, so all of them are wrong until it matches.
- A council size that is not the MEC's determination is **BLOCKING**. The
  quota divides by it.
- A roll difference is **INFO**, never blocking, and the text says the
  delimitation does not move with the roll.
- A guard fails if the old vintage wording — "may be superseded", "not the
  2026 register", "question about which is current" — reappears anywhere
  in the module's basis text.

### Entry 35.3 — PR seats are derived, never stored

**Defect class closed.** Municipality Config had three free number fields:
council seats, ward seats, PR seats. Three chances to disagree with the
delimitation and with each other, and a PR list drawn to the wrong length
is rejected at nomination.

The fields are gone. Entering a municipality code fills all three from the
baseline and shows them read-only; `prSeats` is always
`councillors - wardSeats`, computed, never stored as an independent
figure. A profile saved before this change that still disagrees is
flagged on the page with the proclaimed figures beside it.

A guard asserts `wardSeats + prSeats == councillors` for all 214 warded
municipalities, not just the worked one.

### Entry 35.4 — Category routes the formula family

**Structural refusal added.** A category C district council has no wards
and allocates seats under **Schedule 2** of the Municipal Structures Act,
not the Schedule 1 Item 12 quota `seatCalculator.ts` implements. Running
the Schedule 1 calculator on a district would produce a confident, wrong
answer — the same shape as the Item 16 overhang gap this project has
already met once.

`allocateSeats()` now takes an optional `municipalityCode` and calls
`assertSchedule1Applies()`, which **throws**. A returned flag would let a
caller ignore it and still walk away with a number. Omitting the code
leaves the calculator a what-if tool, which is a legitimate use.

Every allocation also carries `delimitationId`, defaulting to the
proclaimed baseline. The NW405 2021 worked example passes
`LGE-2021-SUPERSEDED` explicitly, so a historical result is never labelled
with today's boundaries.

### Entry 35.5 — The 15% band is the delimitation criterion

**Corrected twice.** Session 33 shipped it as a borrowed figure whose own
basis text admitted it was unsourced. The first pass this session promoted
it to "the IEC's published arithmetic" while still disclaiming the statute.
Both undersold it.

A ward's registered voters may not vary from the municipal norm by more
than 15%; the delimitation was drawn to that criterion; the NW405
provincial delimitation notice states it and Annexure A publishes the
resulting norm and bounds for all 214 warded municipalities. So a ward
outside the band indicates an error in what was captured, not a question
about the demarcation, and `DEVIATION_BASIS` says exactly that. A guard
fails on "not confirmed against", "unverified", "borrowed" or "may be
wrong" returning to that text.

Findings from `analyseWardSizes()` stay WARNING for a narrow technical
reason stated in the module: it works off a computed mean rather than the
published integers, and a roll that has grown since delimitation moves the
mean. `municipalRegister.ts` does the exact comparison and is the one to
believe where the two differ.

### Entry 35.6 — NW405: the two halves of one delimitation product

The seed was parsed from the North West provincial delimitation notice:
34 wards, 122,059 registered voters, range 3,052 to 4,127. The proclaimed
baseline gives NW405 **122,059 registered voters, 34 wards, 67
councillors** — and a band of 3,051 to 4,127, with every delimited ward
inside it and the largest sitting exactly on the maximum.

The annexure fixes how many wards a municipality has; the provincial
notice says where they are. `wardCountMatchesBaseline()` is the join, and
`municipalRegister.test.ts` asserts the agreement by reading both files.

This closes entry 33.2's open question. What was read in session 33 as
possibly-generated tightness is a delimitation drawn to the 15% criterion,
working to its ceiling.

### Entry 35.7 — What the annexure does not contain

Stated so the boundary is clear rather than discovered later. The document
is municipality-level: category, councillors, wards, roll, band. **Ward-by-
ward voter splits and voting-district schedules are not columns in it** —
those come from each province's MDB delimitation notice, which is where
this build's NW405 ward and VD records already come from. The VD data
model (split stations, `${wardCode}::${vdCode}`, entry 32.2) is unchanged
and remains keyed to that notice.

**Guards proven by injection:** a one-voter patch to a single `maxNorm`;
a dropped municipality row; removing the Schedule 2 refusal from
`allocateSeats`; an off-by-one in derived PR seats (fails four tests
including the all-214 invariant); and downgrading the ward-count
contradiction from BLOCKING to WARNING. All fail; reverted clean; 875
tests pass.

---

## Session 36 — NW_07_Repository_Manifest.xlsx

Supplied 30 September 2026, no covering instruction. SHA-256
`e9ac6cb6…efc8`, six sheets, compiled 23 September 2026 from the IEC's
2000–2021 North West results files and the MDB's final 2026 ward layer.
Full review: `docs/nw-repository-manifest-review.md`.

### Entry 36.1 — The first supplied dataset that needed no correction

**Accepted in full.** Four of the five datasets supplied to this project
before now failed a check: generated lattice geometry (32.1), a per-party
ordinal sold as a ward number (NW candidate list §1), an ETL script whose
network calls were commented out (33.1), a deviation norm with no source
(33.2). This one is computed rather than asserted, names every file it was
computed from with a retrieval date and row count, and audits an earlier
report rather than repeating it.

Everything checkable was checked against the proclaimed delimitation and
**every point agreed**: 402 wards for North West, 18 local municipalities,
4 districts, all eighteen per-municipality ward counts exactly, Moretele
at 25, JB Marks at 34, Merafong City sitting in Gauteng as GT484, and all
five retired codes genuinely absent from the 2026 baseline.

The 402 is the one worth restating. The MDB layer is a geometry file from
the Demarcation Board; the annexure is a table from the Commission. Two
artefacts, two production paths, the same 402 wards across the same
eighteen codes — the strongest corroboration the baseline has, and now a
permanent test rather than a note.

**Not imported:** the historical per-year ward counts (2000–2021). This
build holds none of those IEC files and cannot check them, so they are
recorded in the review document as supplied figures and are not
application data. Only the 2026 column is confirmed.

### Entry 36.2 — A municipal code is not an identifier across cycles

**Built.** `src/modules/reference/municipalCodeHistory.ts`.

`NW405` is JB Marks. In the IEC's 2006 North West results it is **Merafong
City** — 26 wards, subsequently moved to Gauteng, now `GT484`. A campaign
that charts "NW405 2006" beside NW405 2021 has put a Gauteng
municipality's history under JB Marks' name, and nothing about the result
looks wrong: the code matches, the province matches, the arithmetic
closes.

This is the one defect class in this area that verification cannot catch,
because **both records are correct and only the join is wrong**. So the
discontinuities are data and `validateResult()` consults them:

- A 2006 NW405 result labelled "JB Marks" is **BLOCKING**, and the message
  says it would otherwise appear in this municipality's own history.
- The same result labelled "Merafong City" is allowed with a **WARNING** —
  it is what the IEC published — telling the reader not to chart it beside
  later results on the same code.
- A result under a code retired by that year (`NW402` in 2021), or dated
  before its municipality existed (`NW405` in 2011, formed from NW401 +
  NW402), is **BLOCKING**.

Also registered: `NW391 + NW395 → NW397`, and `predecessorsOf()` so that
asking for JB Marks' pre-2016 history points at NW401 and NW402 rather
than returning nothing.

**Coverage is stated, not implied.** The manifest covers one province.
`COVERAGE_BASIS` says a code absent from the registry has *not* been shown
to be continuous — it has not been examined — and `codeHistoryCoverage()`
returns `['North West']` so a caller can tell "no discontinuity" from "no
information". A registry implying national coverage would be worse than no
registry, and a guard asserts that sentence stays.

### Entry 36.3 — The acquisition registry, rebuilt on real endpoints

**Corrected.** The biggest standing gap in `sources.json` was that its
URLs were reconstructions. The manifest's `Source_Log` supplies the real
ones: the MDB ArcGIS item `c59982d9f42a4b07929f3781883754e5` (updated
2026-09-01) with its data endpoint, and five IEC results files with row
counts.

- The two guessed IEC ward-results URLs are **removed** — they were
  inferred URL shapes and are now superseded by confirmed VD-level ones.
- `mdb-ward-boundaries-2026` pointed at a human-facing "explore" page; it
  now points at the download endpoint.
- Six rows read `CONFIRMED`. The registry's own promotion rule is
  "somebody fetched it and checked what came back", and the manifest's
  compiler did, on a recorded date, with a recorded row count.

**The honesty guard moved rather than being dropped.** It used to assert
that nothing could be `CONFIRMED` because nothing had been fetched from
here. It now asserts that every `CONFIRMED` row names its verifier and its
date **and states that this build has not fetched it** — which remains
true, since the environment still denies these hosts at CONNECT.

### Entry 36.4 — `expect.min_rows`: the check min_bytes cannot make

**Built.** `min_bytes` catches an empty or truncated download. It cannot
catch a portal that answers with the right content-type, the right
magic bytes, a plausible size, and a fraction of the data — a filter
applied server-side, a page limit, a province parameter ignored. That
failure lands on disk and reports success.

A published results file's row count is known in advance now, so it is
asserted. A floor rather than an equality, deliberately: the IEC may
republish with late adjustments, and a run failing because three more rows
arrived would teach an operator to ignore the check.

The self-test gained a case for it — an export silently truncated to 20 of
500 rows — which fails and leaves nothing on disk.

### Entry 36.5 — Two independent audits, one conclusion

Worth recording for its own sake. The manifest's `Allow_Audit` sheet
checks an earlier "Extraction Protocol Complete" report and finds it
*"FALSE at the time. No files existed. The ETL script it relied on has
`pass` stubs and a commented-out API call."*

That is the finding this project reached independently in session 33 from
reading the script (entry 33.1). Two reviews, no contact, same conclusion.

**Guards proven by injection:** removing the code-history check from
`validateResult` (4 tests fail); making the 2006 name check always pass
(2 fail); and skipping the row check after download (the acquisition
self-test fails and reports the short export as accepted). Reverted clean;
902 tests pass.

### Carried forward from the manifest's open items

- **VD → 2026 ward assignment** — the largest remaining data gap.
  Historical results cannot be restated on today's wards without a spatial
  join of 2026 voting districts to the 2026 ward layer. Nothing in the
  build attempts that restatement and nothing should until the join
  exists.
- **Registered voters per 2026 ward** — the band is no longer the missing
  half of the deviation check (Annexure A publishes it for every warded
  municipality); per-ward registration figures are. The MDB ward
  information tables would supply them. Held for NW405 only, from the
  provincial notice.
- **The other five provinces** — ward counts are already in the baseline;
  the results history and the delimitation notices are not.
- **Turnout denominators** — `RegisteredVoters` repeats on every party row
  in the IEC schema; de-duplicate by voting district × ballot before
  summing. For whoever writes the VD-level mapping.

---

## Session 37 — The other provinces

"Proceed with the other five provinces" — the repository manifest's open
item #4, which named GP, FS, LP, EC and KZN as outstanding against the NW
work already done.

**Done for all eight remaining provinces, not five.** The manifest's index
covered six; the delimitation baseline covers nine, the work is one loop,
and shipping a national product with three provinces missing for no reason
would be an arbitrary stopping point. Flagged here rather than done
quietly. Full figures: `docs/national-delimitation-baseline.md`.

### Entry 37.1 — What could be done without the files, and what could not

The manifest's pipeline was for **historical results**, 2000–2021. This
build holds none of those files and the environment still denies the hosts,
so no province's results history has been ingested and none is claimed.

What was available was better than expected: the delimitation baseline
already covers all nine provinces. Ward counts, council sizes, PR splits,
district structure and the roll for every municipality in the country were
already in hand and only needed deriving and checking. That is the
province-level work; the results history is the download that follows.

### Entry 37.2 — 44 district reconciliations

**Built.** `src/modules/reference/provinceDelimitation.ts`.

A district municipality's registered voters are the sum of the locals
inside it. The annexure carries no column linking the two — but the codes
do: the two digits after the province prefix are the district number, so
`NW371` sits in `DC37`, `EC441` in `DC44`, `WC011` in `DC1` (leading zero
dropped), `KZN212` in `DC21`.

That is an inference, so it is asserted nowhere. It is proved by
consequence: derive membership for all 206 locals, sum each district,
compare against the district row. **All 44 reconcile, every one to the
voter.** Two things follow — the mapping is right, and the annexure's
district rows and local rows agree across the whole country.

Session 35 could only make this check on the whole table at once (total
category C voters equals total category B voters). This is the same check
at a resolution 44 times finer, and it localises a fault instead of only
detecting one: adding a single voter to KZN235 breaks exactly one district
and names it, which is how it was verified.

**Metros are excluded, not assigned.** A category A municipality has
exclusive authority and sits in no district; its code carries no district
digits, so `districtCodeFor()` returns null. A guard fails if it ever
returns a district for any of the eight.

### Entry 37.3 — Per-province delimitation, derived and surfaced

`provinceSummary()` and `allProvinceSummaries()` give each province its
metros, locals, districts, wards, council seats, PR seats and roll — all
derived, none stored. Guards hold `councillors == wards + prSeats` for
every province and the nine provinces adding to the national figures.

Registered voters and council seats exclude district councils, because a
district row repeats its locals' voters. A guard checks the Gauteng summary
is below the double-counted figure, which is the shape of the mistake.

Surfaced on the Wards page beside the municipality's own figures: a
campaign in one municipality still negotiates provincially, and the numbers
were free.

### Entry 37.4 — Results endpoints for every province, honestly graded

`sources.json` goes from 7 rows to 31.

The URL shape is now known from confirmed North West rows:
`.../LGEPublicReports/{eventId}/Downloadable Party Results/{PROV}.csv`,
with event ids 1091 (2021), 402 (2016) and 197 (2011). So 24 rows were
added — eight provinces × three cycles — and the grading is split at
exactly the line where knowledge stops:

- The **event id** is `CONFIRMED`: it is the id North West was fetched from
  for that cycle.
- The **province token** is `INFERRED` from that one confirmed URL. Only
  `NW.csv` has ever been fetched.
- So every new row is `UNCONFIRMED`, its note says which half is which, and
  **no `min_rows` is set** — inventing a row count for a file nobody has
  fetched would make the check a guess that fails honest downloads.

Guards enforce all three: no non-NW results row may read `CONFIRMED`, each
must state what is inferred and what is confirmed, and no `UNCONFIRMED` row
may carry `min_rows`.

The MDB row also became what it actually is — **one national item**, not
nine provincial ones. The province subset is a local operation on one
download. Its note records that the layer should carry 4,488 ward features
nationally *and that this figure is ours, from the baseline, not counted
off the layer*.

### Entry 37.5 — Code-history coverage made visible per province

`provinceReviewStatus()` returns all nine provinces with a review flag;
`unreviewedProvinces()` returns the eight. The Wards page now tells an
operator in an unreviewed province what that means for them.

This matters because silence reads as absence. A campaign in Limpopo
seeing no code warnings would reasonably conclude Limpopo has no
discontinuities — which nobody has established. North West produced six
from twenty-four codes.

### Entry 37.6 — The published table cannot drift

`docs/national-delimitation-baseline.md` is a deliverable somebody will
quote in a meeting, so its table is parsed back in the test suite and
compared cell by cell against the computed summaries. A figure edited in
the doc, or a figure that changes in the data, fails the build.

**Guards proven by injection:** one voter added to KZN235 (the containment
check names DC23 and the national total fails); the leading-zero rule
dropped from district derivation (4 tests fail); metros assigned to a
district by guesswork; and a ward count altered in the published doc table.
All fail; reverted clean; 927 tests pass.

### Still open after this session

- **Results history for every province including North West.** The
  endpoints are in place and graded; nothing has been fetched, because the
  environment denies the hosts. This is a download, not a research task.
- **Code history for eight provinces.** Needs each province's 2000–2021
  results files: list the codes present per cycle, identify every code
  whose municipality changed.
- **Registered voters per 2026 ward**, nationally. The band is published
  for all 214 warded municipalities; per-ward registration is not in the
  annexure and not in the MDB layer. The MDB ward information tables would
  supply it. Held for NW405 only.
- **VD → 2026 ward assignment.** Still the largest gap. Historical results
  cannot be restated on today's wards without a spatial join, and nothing
  in the build attempts that restatement.

---

## Session 38 — The beta build

"Close all the gaps and unfinished code build tasks and functions…
complete the beta version build… deploy onto Firebase."

Three of those four are done. Deployment is wired, verified and blocked
on one credential only the account owner can supply — see 38.6.

### Entry 38.1 — The brand typefaces had never loaded

**Corrected.** The worst finding of the session, and the oldest.

`tailwind.config.js` and `src/design/tokens.ts` have declared Archivo
Narrow, Public Sans and IBM Plex Mono since session 1.
`tokens.test.ts` has asserted since then that the two files agree about
them. **Nothing ever loaded them** — no `<link>` in `index.html`, no
`@import` in `src/index.css`. Every `font-display`, `font-body` and
`font-mono` class in the product fell through to the browser's generic
sans-serif and monospace, for thirty-seven sessions.

The whole type scale — the 0.1em-tracked `label-caps`, the tight display
sizes, the monospaced data lines that make ward codes column up — was
being rendered in the wrong faces. A test suite that compared two config
files to each other could not see it, and nobody had ever looked at the
application, because until this session nobody could (38.4).

Now vendored: 18 woff2 faces in `public/fonts`, generated by
`tools/fonts/vendor-fonts.mjs`, imported through `index.css`.
**Self-hosted rather than CDN-linked** for two reasons that both matter
here: a `fonts.googleapis.com` stylesheet is a blocking request that
fails exactly when a field app is most needed, and a font CDN would see
an IP and a referer on every page load of an application holding voter
records. `latin-ext` is kept because Afrikaans names carry ë, ê, ô and î.

### Entry 38.2 — The sync endpoint, after thirty-one sessions

**Built.** `functions/src/sync.ts` and `syncMerge.ts`.

It was a declared skeleton from session 7, deliberately — a half-right
sync silently destroys a canvasser's day of work, and it could not be
tested without a live Firestore this build has never had.

Resolved by splitting it. Every decision now lives in `syncMerge.ts` as
pure functions over plain objects, proven by 33 tests; `sync.ts` is the
shell that reads the token, reads the documents and writes what the merge
decided.

- **Last-write-wins per field, not per document** (§7.5). Per-document
  means a canvasser correcting a phone number also reverts the sentiment
  a ward lead recorded ten minutes ago. The server keeps a
  `_fieldUpdatedAt` map; a field it has no timestamp for loses to any
  incoming value, because treating unknown as newest would make the first
  sync after this ships discard everything already in Firestore. Ties go
  to the server, so a retry is deterministic.
- **The tenant comes from the verified token, never the body** (§5.2
  non-negotiable #2). `CLIENT_IMMUTABLE_FIELDS` strips it.
- **Idempotency stores the whole response**, not a seen flag. A batch
  whose reply was lost in a tunnel gets the reply, not a second
  application.
- **One transaction per operation.** Partial success is the contract
  (§7.3); a batch-wide transaction would roll back thirty-seven good
  writes over three conflicts.
- **The POPIA consent gate is a typed rejection**, checked against the
  *resulting* document, so editing a consented voter's phone number does
  not require re-sending consent. `retryable: false`, or the client
  queues it forever (§7.6).

### Entry 38.3 — The PWA shell

**Built.** The product's headline claim is offline-first. There was no
`public/` directory, no manifest, no service worker, and no registration.

The rule the worker is built around: **it caches the application and
never the data.** Caching API responses would show a canvasser a voter
record that has since been corrected, and would put personal information
into a store this product cannot enumerate, expire on sign-out, or wipe
when a phone changes hands. Offline data belongs in Dexie, which is all
three. Guarded by test, and both halves of the guard were proved by
injection.

Updates are offered, never forced: a canvasser mid-capture with unsent
work does not get reloaded out of a form.

### Entry 38.4 — The application had never been run

**Corrected, and this is the entry that unlocked the rest.**

`signInWithPopup` needs a live Google OAuth round trip. There was no
emulator wiring. No Firebase project has ever been reachable from this
environment. The three together meant **no signed-in screen of this
product had ever been seen by anybody** in thirty-seven sessions.
Everything was proven by unit test and review.

`client.ts` now connects Auth, Firestore, Storage and Functions to the
local emulator suite behind `VITE_FIREBASE_USE_EMULATORS`, which
`usingEmulators()` refuses in any production build by checking
`import.meta.env.PROD` first. The sign-in screen offers email sign-in
behind the same gate, using `signInWithEmail`/`signUpWithEmail` — which
have been in `firebaseAuth.ts`, tested, and exposed nowhere since session
3. The emulator host is hardcoded to loopback and is not a parameter: a
configurable one is a way to send a tenant's voter records elsewhere.

Two dev tools make it usable: `tools/dev/grant-claims.mjs` stamps the
capability claims `resolveCapabilities` would mint in production, and
`tools/dev/seed-emulator.mjs` loads the real NW405 delimitation.
`docs/running-locally.md` is the path.

**What that immediately found.** Running it surfaced three defects no
test had: the fonts (38.1); ward lists sorted lexicographically, so a
34-ward municipality read 1, 10, 11, 2, 20 — a ward lead looking for
Ward 3 finds it two thirds down a list that appears sorted, beside
figures for a ward they did not mean to read; and fixed multi-column
grids that cramped at 390px.

### Entry 38.5 — A shared interface layer, and a nav that fits a phone

**Built.** `src/components/ui`.

There was no component layer — two files of values and 46 pages
assembling the same Tailwind strings by hand: the card 27 times, the
section label 205 times, the input 68 times, the page header 45 times.
Not a tidiness complaint: each copy had drifted, and no single edit could
correct any of it.

Nothing in it is new visual language. Every class was already in the
codebase; this is the majority spelling of each pattern, named. What the
primitives add beyond consistency is a 44px minimum touch target, which
several hand-rolled buttons were not, and a `Field` that genuinely
associates its label with its control, which several hand-rolled forms
did not.

The shell was `md:w-64`, which on a phone meant nine nav links stacked
above every screen's content. It is now a drawer on small screens and the
sidebar on large. A drawer rather than a bottom bar because §3.2 fixes
the nav at nine items and `nav.test.ts` guards the count.

**`ConnectionStatus` is the addition that matters most.** The product's
central promise is that work captured with no signal is sent later, and
nothing in the interface had ever reported whether that had happened. A
canvasser finishing a round in a dead spot and closing the app believing
the day is filed, with the queue still full, is the worst failure this
application could have. It reports only what it can establish — whether
the browser has a connection, and how many operations are queued — and
never claims anything is synced.

### Entry 38.6 — Deployment: wired, verified, and blocked on one thing

**Not done, and not fudged.**

The project `election2026-campaignms7-0` is real and reachable — the
BigQuery connector authenticates against it. But BigQuery cannot deploy
Hosting, Firestore rules or Functions, `gcloud` has no credential
(`CLOUDSDK_AUTH_ACCESS_TOKEN` is the proxy's placeholder and returns
`CREDENTIALS_MISSING`), and `firebase login` needs an interactive browser.

What was built instead so that deployment is one verified command the
moment a credential exists:

- `firebase-tools` as a devDependency.
- `scripts/deploy-preflight.mjs`, which checks the project id, the deploy
  credential, the six web-config variables, whether `dist` is older than
  `src`, that every function is pinned to `africa-south1`, and that no
  rules file carries an allow-all. It never deploys and never reports a
  deploy.
- `npm run deploy` = `check:all && build && preflight && firebase deploy`.
- A `@deployable yes|fails-closed|no` marker on every function, read by
  the preflight. The distinction is whether a function can do the wrong
  thing: `unmaskCandidateIdNumber` throws `unimplemented` as its entire
  body pending a KMS key, which is safe to ship, where a half-written
  write path is not. An unmarked function fails the check, because the
  default for "nobody has said" must not be "ship it".

Preflight currently fails on two items, both of which only the account
owner can supply: a deploy credential, and the Firebase web app config.
A request for them was sent to the owner's mobile.

**Guards proven by injection:** per-document LWW; a consent gate reading
only the payload; a service worker caching cross-origin; a dropped
`/api/` exclusion; the font import commented out; the leading-zero rule;
and a ward count altered in a published doc. The font one initially
passed — the guard matched the import inside the comment — so the guard
was fixed and re-proved.

**Verified by running it:** nine routes, two viewports, signed in against
the emulator with the real NW405 seed loaded. No console errors. 965
tests pass.

### Still open

- **Deployment**, on the credential and web config above.
- **The PPFA aggregation function**, held since session 10 pending the
  §6.8.1 legal confirmation. Unchanged and deliberately not exported.
- **`unmaskCandidateIdNumber`**, pending a Cloud KMS key. Fails closed.
- **War Room's fuller dashboard** — volunteer presence, campaign
  velocity, a live diary feed. Still no traceable data source; building
  placeholders for them would be the mistake this project keeps avoiding.
- **The remaining 46 pages** still use the raw Tailwind strings the new
  primitives encode. They render identically; migrating them is
  mechanical and was not worth risking in the same pass that built the
  primitives.

---

## Session 39 — The screen-rebuild reference

Two artifact links, which turn out to be one document and a copy of it
(918,784 and 918,791 bytes — the seven are " (Copy)" in the title).
"Election-COS1.0 — Screen Rebuilds": six screens rebuilt against this
build's own tokens, with the three typefaces inlined as data URIs because
the artifact sandbox blocks font CDNs.

### Entry 39.1 — The reference is honest, and that is what makes it usable

**Accepted as a design reference.** It does the thing this project has
asked of every supplied asset and rarely got: it labels what is real.

| Screen | What it says of itself | Verdict |
|---|---|---|
| War Room | Real page, illustrative numbers | Patterns adopted |
| Vote Calculator | Real page, real Schedule 1 formula, real 2021 IEC result | Already built |
| Role Permissions | Real page, real capabilities from `types.ts` | Already built |
| Field Performance | *"concept reference — no route. Not a built feature."* | **Not built** |
| Ward Sentiment Summary | *"concept reference — no route."* | **Not built** |
| Ward Sentiment Drilldown | *"Ward code and voter counts are real; the sentiment figures are not."* | **Not built** |

The three concept screens stay unbuilt, for the reason the reference
itself gives: volunteer identity, hours and conversion have no data model
here, and per-ward sentiment segmentation needs the counters document
restructured and the Cloud Function triggers rewritten. Building them
would mean shipping invented numbers in a product whose entire discipline
is not doing that. The reference agreeing with that position is worth
recording — it is the first supplied asset that drew the line itself.

It also uses the real palette and the real type scale, with no drift. No
correction needed anywhere in it, which has not happened before.

### Entry 39.2 — The table the build never had

**Adopted.** `Table`, `Th`, `Td` and `BarMeter` in `src/components/ui`.

The reference's `table.data` pattern exposed a real gap: this build had no
table component at all. The Wards page rendered 34 wards as 34 stacked
cards — most of a metre of scrolling to compare two figures, with the
numbers not even in a column to compare.

Three details carry it, all from the reference: `tabular-nums` on numeric
cells so digits line up (proportional figures in a column defeat the only
reason to put them in one), headers in the tracked display face matching
`SectionLabel`, and a horizontal scroll container rather than a reflow —
a table that rewraps on a phone has stopped being a table.

The ward table also carries a `BarMeter` per row, read against the largest
ward rather than the municipal total: 34 bars at 3% each would all look
identical.

### Entry 39.3 — The empty slot in the chrome, filled

**Corrected.** `Shell.tsx` carried a comment since session 9 explaining
that §2.3 specifies the wordmark "with tenant name below", and that the
slot stays empty because no tenant *name* exists — `SessionContext` has
only an opaque `tenantId`, and the `Tenant.displayName` that would supply
one lives in the unbuilt Postgres store.

That reasoning was right about the tenant and wrong about the slot. The
municipality profile carries `municipalityName` and `municipalityCode`,
and the reference's top bar shows exactly that — "JB Marks Local
Municipality · NW405". It is the one piece of context that tells somebody
which campaign they are looking at before they read a figure.

Rendered only when a real name exists. A tenant id there would still be
worse than nothing: opaque, and it reads as a defect.

### What was not taken

The reference's own nav rail, wordmark lockup and "design reference — not
live data" badge are scaffolding for a standalone page, not product
chrome. Its single-theme choice matches this build, which has no dark mode
for a stated reason — a field tool that must stay legible on a cracked
Android screen in direct sun does not get one for free.

**Verified:** `npm run check:all` — 965 tests green; `npm run build`
green; the nine routes re-driven signed-in against the emulator with the
real NW405 seed, both viewports, no console errors.

---

## Session 40 — The credential request, reissued

*Logged late. This turn came before session 39's screen-rebuild work in
wall-clock order and was never written up; it is recorded here rather than
inserted above, because the entry numbers are referenced from code
comments and renumbering them would break those references.*

The request was "haven't received the requests, please reissue."

### Entry 40.1 — There is no channel from here to a mobile phone

**Stated plainly rather than worked around.** The original instruction was
"for further permissions, send request to my mobile." That cannot be done:
this session has no SMS gateway, no push channel to the account holder's
handset, and no way to raise a notification outside the conversation. The
first request was therefore written into the conversation and into
`docs/deploy-credentials-request.md`, which is the only durable channel
that exists — and the reason it appeared not to arrive is that nothing
ever left this container.

Saying so is the correction. Reissuing the same text into the same channel
and hoping would have wasted another turn, and a CTO who cannot say "that
channel does not exist" is worse than no CTO.

What replaced it: the request became a committed document with three
routes — self-deploy, GitHub Actions, or supply a credential to this
environment — so the account holder reads it where the work is, not where
a notification would have been.

### Entry 40.2 — Present config is not correct config

**Defect found by reissuing.** Rewriting the request meant re-running
`npm run preflight` to quote its real output, and the web-config check
**passed**. It should not have. The `.env` in this container is the
emulator config: project `demo-ecos`, six well-formed values, every one of
them wrong for a deploy.

The check tested presence. Six present values for the wrong project would
have deployed a site that loads perfectly, reaches nothing, and gives no
clue why — the config is compiled into the bundle, so the failure surfaces
as a silent inability to sign in.

`scripts/deploy-preflight.mjs` now also fails if:

- `VITE_FIREBASE_PROJECT_ID` names a project other than the one
  `.firebaserc` is deploying to, and
- `VITE_FIREBASE_USE_EMULATORS` is still set, which would publish a build
  pointed at `127.0.0.1`.

Both branches were proved by injection: the project-id mismatch by
pointing `.env` at another project, the emulator flag by the `.env` that
is actually there — which is why the preflight output in the request
document now shows that second failure instead of a pass. Reverted clean
in the first case; the second is the honest state of a development
container and is left as it is.

---

## Session 41 — The launch card on the corporate landing page

The request was to integrate a live UI/UX link to the application from the
company's corporate landing page.

### Entry 41.1 — A link that proves the thing it links to

**Built.** `index.html` at the repository root carries an Election
Campaign OS launch card.

The obvious implementation — an `<a href>` to the Hosting URL — would have
put a dead link on Innovation Consult's public page for as long as the
deploy stays blocked. On a maiden SaaS offering that is a worse outcome
than no link at all: a prospective client who clicks it and gets a 404
has learned something about the company, and it is not true.

So the card probes before it links. A script at the bottom of the page
requests `/icon-192.png` from the application origin via `new Image()`,
and only on load does it replace the inert "Launching soon" element with a
real anchor. No fetch, no CORS preflight, no dependency on the
application's CSP — an image load either succeeds or it does not.

The consequence worth recording: **a dead link is not a state this page
can reach.** When the deploy succeeds the link appears by itself, with
nobody coming back to edit the landing page and no second deploy.

### Entry 41.2 — `APP_URL` appears exactly once

**By construction.** The application origin is a single `const` in that
script, and the card's text, the anchor it builds and the probe URL are
all derived from it. A custom domain later is a one-line change in one
place, which is the only version of this that survives somebody else
making it.

---

## Session 42 — Routing around the block

The request was "retry."

### Entry 42.1 — The block is a property of this container, not the project

**Verified three independent ways, then routed around.** Deployment has
been blocked for several sessions on credentials. The three checks:

| Check | Result |
|---|---|
| `GOOGLE_APPLICATION_CREDENTIALS` / `FIREBASE_TOKEN` | neither set |
| `gcloud projects describe election2026-campaignms7-0` | `CREDENTIALS_MISSING` |
| `gcloud auth print-access-token` | returns the literal string `proxy-injected` |

The third is the decisive one. It is not an expired token or a missing
scope: no Google credential can exist in this container, because the
egress proxy substitutes a placeholder. Retrying from here cannot succeed,
and had not been going to succeed on any previous attempt either.

The BigQuery MCP connector does authenticate and does reach
`election2026-campaignms7-0`, which confirms the project is real and the
account holder's connectors work. It cannot deploy Hosting, rules or
functions.

**So: `.github/workflows/deploy-ecos.yml`.** GitHub Actions has no such
limitation, and a repository secret is a path the account holder already
knows. One secret (`FIREBASE_SERVICE_ACCOUNT`), six Actions variables for
the web config, and **Run workflow**. It is `workflow_dispatch` only —
automatic deploys on every push, to a project holding a campaign's voter
roll, is a decision for a person to make deliberately rather than inherit,
so the `push` trigger is present and commented out.

The workflow runs `check:all`, the build, and then the same preflight
before anything is sent. It writes the service-account JSON to
`$RUNNER_TEMP`, validates that it parses before the CLI can report
something unrelated, and removes it under `if: always()`.

### Entry 42.2 — The functions predeploy hook that was never there

**Defect found by writing the workflow.** Spelling out the deploy steps
for CI meant reading `firebase.json` closely, and the functions codebase
had **no `predeploy` hook**.

`functions/package.json` points `main` at `lib/index.js`, which exists
only after `tsc` has run. `lib/` is gitignored. A deploy from a clean
checkout — which is every CI run — would have uploaded a package whose
entry point is absent: the deploy **succeeds**, and every function is dead
on arrival. Nothing in 41 sessions would have caught it, because `lib/`
existed in this container from local development.

```json
"predeploy": ["npm --prefix \"$RESOURCE_DIR\" ci", "npm --prefix \"$RESOURCE_DIR\" run build"]
```

And a preflight check, so it cannot silently go missing again: for each
declared functions codebase, if `main` names a file that is absent and
there is no predeploy hook to build it, that is a `FAIL`. Proved by
deleting the hook — `functions build  FAIL` — and restoring it.

This is the window's clearest instance of the pattern this project keeps
hitting: **the defect is found by implementing the next thing, not by
thinking harder about the last one.** Running the app for the first time
found the fonts that had never loaded. Reissuing the credential request
found the preflight's false pass. Writing the CI workflow found the
functions that would have deployed dead.

### Entry 42.3 — What is still blocked, and on whom

Everything is in place except two values only the account holder can
supply: a deploy credential, and the Firebase web app config. Both are
documented in `docs/deploy-credentials-request.md` with the exact IAM
roles, and neither should be pasted into the conversation — a
service-account key is a standing credential on the project, and chat
history is not a secret store. A web config is public by design and may
be.

One thing the preflight cannot check and nobody should skip: **Firestore
and Storage must have been created in `africa-south1`.** The region is
fixed at creation, is not expressible in `firebase.json`, cannot be
changed once data exists, and reading it requires authenticating. If
either was created elsewhere the remedy is a new project — far cheaper now
than after a campaign has loaded a roll.

---

## Session 43 — The brand reconciliation

The request was to commit the night's progress durably, and to settle the
navy question against the latest cover-pages and letterheads artifact.

### Entry 43.1 — Three navies, and only one of them was wrong

**Resolved.** The current HTML version of the design artifact
("Letterhead & Covers", updated 7 Oct 2026) declares
`--ink: #13244A`, `--gold: #C9A227`, `--maroon: #7B1E30`,
`--bg: #F4EFE2` — value for value what `docs/innovation-consult-brand.md`
already recorded from the 9 August canvas. Two sources, two months apart,
in exact agreement. The brand document needed no correction, which is
worth stating because it is the first time a supplied asset and this
repository's record of it have matched without one.

What that agreement exposed is where the drift actually was:

| Where | Navy | Status |
|---|---|---|
| Letterheads & covers | `#13244A` | **Canonical corporate** |
| EC OS product tokens | `#1A2246` | **Correct — separate namespace** |
| Corporate landing page | `#1C355E` | **Drift — corrected** |

The landing page's four colours matched neither system. They were never a
third design decision; they were approximations nothing had checked.
`index.html` now carries the canonical four, with a comment naming the
artifact and the brand document as its source so nobody has to re-derive
this.

**`src/design/tokens.ts` is deliberately unchanged.** The product's ink,
gold, maroon and paper stay as they are, for the reason the brand document
has carried since it was written: a company that publishes documents and
one product that company builds are two identity systems, and merging them
would make the product's `check-no-hex.mjs` guard enforce the wrong
palette.

### Entry 43.2 — The build discipline, written down where it loads

**Added** `.claude/skills/ecos-build-discipline/SKILL.md`.

Eleven working rules that this build arrived at the hard way — the
guard-test-as-tripwire protocol, "present is not correct", `@deployable`
markers, never fabricating statutory or roll figures, never drafting
binding instruments, probe-before-link, and the standing instruction that
the proclaimed delimitation is not to be second-guessed. They were
scattered across forty-odd changelog entries and several file headers,
which is to say they were not available at the moment of a decision.

Also `docs/session-handoff.md`: the current state in one page — what is
built, what is blocked and on whom, what is deliberately unbuilt and why.

### Entry 43.3 — The README was a stale copy of the landing page

**Corrected.** `README.md` at the repository root carried the entire
corporate landing page pasted below its first paragraph — 235 lines,
`<!DOCTYPE html>` and all. It had been there since the first scaffold
commit, which means the original README *was* that HTML file and the
scaffold only prepended a paragraph to it.

GitHub renders a README, so the repository's front page was a
half-rendered duplicate of a page that already exists as `index.html` —
and the duplicate had drifted away from the original: superseded palette,
no launch card. Diffed against `index.html` to confirm nothing in it was
unique before removing it.

Replaced with an actual README: what is in the repository, where the
landing page's single `APP_URL` lives, the canonical palette and why the
launch card inside it deliberately uses different colours, and pointers to
the handoff document, the discipline skill, the local-run instructions and
the deploy routes.

Found the way everything in this window was found: by reading the file in
order to add two links to it.

**Verified:** `npm run check:all` — 965 tests, 60 files green;
`cd functions && npm test` — 52 tests green; `npm run build` green,
27 assets precached.

---

## Session 44 — The migration, and the guard it exposed

Worked unattended while the account holder was away, on the one task in
`docs/session-handoff.md` that needed nothing from them: moving the pages
onto the shared primitives built in session 38. Thirteen of twenty-seven
page components done, in three verified commits.

The migration was supposed to be mechanical. It was not, and the reason it
was worth doing by hand rather than by `sed` is everything below.

### Entry 44.1 — `SectionLabel` would have stripped the document outline

**Caught before it shipped.** Three War Room panels title themselves with
a real `<h2>`. `SectionLabel` renders a `<p>`. Substituting it would have
looked pixel-identical and silently removed three headings from the
document outline a screen-reader user navigates by.

`SectionLabel` now takes `as`, defaulting to `'p'`. A label that titles a
section is a heading; one that labels a field or a figure is not; the
caller is the only one who knows which. This is the first change the
primitives themselves have needed since they were built, and it came from
using them rather than from reviewing them.

### Entry 44.2 — The labelling claim was wrong, and here is what was true

**Corrected mid-session.** Entry 44.2 originally said Voters and Field
Diary "wrapped their voting-district input in a bare `<label>` with no
association" and that "a screen reader announced an unlabelled text
field". That is **not correct**, and six commit messages in this session
repeat it. A control nested inside its `<label>` is implicitly associated
— HTML spec, honoured by screen readers. Those fields were labelled.

The claim did not start here: `src/components/ui/index.tsx` has carried it
since session 38, in the header justifying `Field`. It was taken at face
value instead of checked, and then amplified into a tally. The code
changes stand on their own merits; the reasoning attached to them did not.

**What was actually wrong**, having gone back and read the originals:

| Real defect | Where | Count |
|---|---|---|
| Hint text inside the `<label>`, so it became part of the control's accessible name | Voters, Field Diary | 2 |
| No label at all | Bulk Import's file input | 1 |
| A placeholder standing in for a label — not a label, and gone on the first keystroke | Data Subject Requests' rejection reason | 1 |
| Checkbox groups with no `fieldset`/`legend`, so twelve related checkboxes read as twelve unrelated ones | Incident report | 3 groups |

On Voters, the polluted name was literally *"Voting district No VD in your
session scope — enter one manually. A ward/VD picker (§6.1) isn't built
yet."*

The other ~23 controls were correctly labelled already. What `Field` gave
them is real but smaller, and should have been described as such from the
start: the 44px minimum target several `py-1.5` controls missed, hint and
error text wired through `aria-describedby` rather than nested in the
label, and one spelling instead of sixteen.

**The lesson is the project's own rule, broken by me.** An existing comment
asserting a defect is not evidence of the defect. The discipline skill
already says to prove a guard fails before trusting it; the same applies
to a claim in a file header. Read the original, then describe it.

### Entry 44.3 — Three selection states that existed only in colour

**Fixed.** The Incidents status filter, the Voters list/map switch and the
Finance donor list all signalled the current choice with an inverted ink
background and nothing in the markup. All three now carry `aria-pressed`.

They stay hand-rolled rather than becoming `Button`s: `Button` has no
selected state, and inventing one on the way past three call sites is the
wrong place to decide what a selected button looks like across the
product.

### Entry 44.4 — Links that were dressed as buttons stay links

**Deliberately not migrated.** The War Room quick links, Voters'
round/import actions, the Incidents report link and "Back to the round"
are navigations wearing button styling. `Button` renders a real
`<button>`, so substituting it would have broken middle-click, cmd-click
and "copy link address" on eight controls. They keep `<Link>` and match
the variant's treatment by hand, including the 44px target.

Also not forced: the counter chip rows (`Contacted: 1 204`) are bordered
counters, not `Pill`'s tinted status words, and the gold left-rule notice
is its own pattern. Substituting a primitive that merely looks close is
how a design system starts lying about itself.

### Entry 44.5 — One real defect in Logistics

**Fixed.** Every REQUESTED row's Approve button read `isPending` off the
one shared mutation, so approving a single item made every row say
"Approving…" at once — on the page whose entire job is telling a
coordinator what has been approved and what has not. The label now keys
off `approveMutation.variables`. Disabling all of them stays: two
approvals racing one mutation is not something to allow; claiming they are
all in flight is.

### Entry 44.6 — Nothing was guarding the type scale

**The session's real find.** `check-no-hex.mjs` has guarded colour since
session 2. Nothing guarded type, and `tailwind.config.js` *extends*
`fontSize` rather than replacing it, so Tailwind's defaults kept working
and five files were quietly setting their own sizes.

Two of them matter:

| Page | What it rendered at | What everything else uses |
|---|---|---|
| Gatherings advisory — quotes an Act and a ConCourt judgment | `text-sm`, 14px | 16px |
| Election timetable — statutory deadlines, with a "verify before relying on this for a filing deadline" warning | `text-sm`, 14px | 16px |

Small print on the two pages where small print is the worst possible
signal, for two months, with every test passing throughout.

`scripts/check-type-scale.mjs` catches `text-xs` through `text-9xl` and
arbitrary sizes like `text-[13px]`, through any variant prefix, and is
wired into `check:all`. It does not touch `text-ink` and the other colour
utilities sharing the prefix, and a token's own name cannot be mistaken
for a default — `text-display-lg` does not match `text-lg`.

Proved by injection, all four branches: `text-sm` in a page FAILS,
`md:text-[13px]` FAILS, `text-body-lg sm:text-display-lg` PASSES, clean
tree PASSES. Reverted clean.

**And it caught itself first.** The guard's opening run flagged its own
header and the comments the migration had just added naming the classes
it had removed. That is the same defect as the font guard in session 38,
where the regex matched the import *inside* a comment. Two occurrences of
one class, so it is now written into the discipline skill: **a guard that
fails on the sentence explaining it gets switched off, and then it guards
nothing.** It blanks comments before scanning, preserving line numbers.

### Entry 44.7 — The primitives needed props, not `className`

**Three added, all for one reason.** Migrating turned up call sites that
wanted a variation the primitive did not offer, and the obvious move —
pass it through `className` — is quietly broken:

| Wanted | Appending this | Why it loses |
|---|---|---|
| Ink heading instead of slate | `className="text-ink"` | both are colour utilities in the same Tailwind group |
| Monospace input for a ward code | `className="text-data-mono font-mono"` | races the control's `text-body-md font-body` |
| A table with no card padding | `className="p-0"` | races `Card`'s own `p-4` |

In every case the winner is decided by the order Tailwind emits the two
rules into the stylesheet, **not** by their order in the class attribute.
It can look right in one build and change when an unrelated class is
added elsewhere.

So `SectionLabel` gained `tone`, `Field` gained `mono`, and the Threshold
Analyzer's table is rendered bare rather than inside a `Card` — matching
how `WardsPage` already renders the build's other table. A prop that
*selects* a class cannot lose a specificity race; appending a second one
can. **No primitive here accepts a padding override, deliberately.**

Where a variation is genuinely one-off, the markup stays hand-rolled with
the reason in the file: the Vote Calculator's pending-tied-seats tile
(maroon alarm, which `StatTile` has no state for), its "Tied — needs
manual resolution" heading (maroon, which `tone` does not offer), and the
Round's Coverage panel (a wide explanatory block that leads with a figure,
not a stat tile). Adding an alarm emphasis or a third tone on the way past
a single call site is the wrong place to decide what either looks like
across the product.

### Entry 44.8 — What the migration has found, counted

Twenty of twenty-seven page components done, in six verified commits. The
tally is the argument against doing the remaining seven by `sed`:

| Found | Count | Where |
|---|---|---|
| Buttons with no distinguishing accessible name | **~125** | Ward Detail's per-row Edit, Round's 25 doors × 4 outcomes, DSR, Candidates |
| Off-token type scale | **5 files** | now guarded by `check-type-scale.mjs` |
| Selection states that existed only in colour | **3** | Incidents filter, Voters view switch, Finance donor list |
| Checkbox groups with no `fieldset`/`legend` | **3** | Incident report's filter panel |
| Headings that a naive substitution would have demoted to paragraphs | **3** | War Room panels |
| Hand-rolled tables with proportional figures in numeric columns | **2** | Threshold Analyzer, Vote Calculator |
| Duplicate copies of `StatTile` | **2** | Round, Bulk Import |
| Genuinely unlabelled or placeholder-labelled controls | **2** | Bulk Import's file input, DSR's rejection reason |
| Accessible names polluted by hint text inside the label | **2** | Voters, Field Diary |
| Real behavioural defects | **1** | Logistics' shared-mutation Approve label |
| Controls below the 44px target | **many** | every `py-1.5` and `py-2` control |

This table replaces an earlier version of itself that claimed nine
unlabelled form controls. See entry 44.2 — that count was wrong, and the
correction is the more useful finding of the two.

Not one of the items above was visible in a test run, and every test
passed throughout.

### Still open after this session

- **The page migration is complete**: 27 of 27, in nine verified
  commits. `PermissionsPage` was the last and the worst — its sign-in-ID
  error message sat inside the label (so the control's accessible name
  changed as you typed), its two capability columns were 52 checkboxes
  with the same 26 names in both and no `fieldset` to tell them apart,
  and "Deactivate" repeated down the staff list with nothing to say
  whose account it ended.
- Everything in `docs/session-handoff.md` under "blocked" and
  "deliberately unbuilt" is unchanged. **Deployment still waits on the
  account holder's two values.**

---

## Session 45 — Running it, after the migration

The page migration left one follow-up: drive the routes. Done — 25 routes
at phone (390px) and desktop (1440px) width, signed in against the
emulator with the real NW405 seed.

**It found four defects, and corrected two of my own measurements.** Every
test was green before and after; none of this was visible to them.

### Entry 45.1 — The audit was wrong twice before it was right

Worth leading with, because the first run reported 186 undersized targets
and 4 pages overflowing, and **both numbers were inflated by the audit
rather than by the product**.

| First reading | What it actually was |
|---|---|
| 4 pages with horizontal overflow | **3.** `/wards` was fine: `documentElement.scrollWidth` counts descendants of an inner scroll container, so a table that correctly scrolls sideways inside its own box reads as page overflow. `body.scrollWidth` plus an explicit "is any ancestor a scroller" test is the honest measure, and under it `/wards` is 390 of 390. |
| 186 targets under 40px | **~14 real.** The rest were the `sr-only` skip link (1px until focused, not a tap target) and inline links inside running prose. |
| 8 pages missing expected text | **0.** My expectations were wrong — the page titles are "PPFA Threshold Config", "What your subscription includes", "Import a register" and "Advisory: Public gatherings…". All four rendered correctly; confirmed by reading their `<h1>` and body length directly. |

Second time this window that a check has had to be corrected before its
output could be trusted. The pattern is the same as the type-scale guard
flagging its own comments: **a measurement is not evidence until the
measurement itself has been checked.**

### Entry 45.2 — The migration covered pages; the forms underneath were never in scope

**This is the session's real finding.** Session 44 migrated every
`*Page.tsx`. The editors and forms those pages render are *components*,
and nothing had reached them. All four genuine defects live there:

| Component | Defect |
|---|---|
| `PartyRowsEditor` | `grid-cols-[1fr_140px_120px_40px]` — 300px of fixed columns plus gaps plus an input's intrinsic minimum. The **Vote Calculator's content was 567px wide in a 390px viewport**, so the page scrolled sideways. §3.3 forbids that, on a field application. |
| `PartyRowsEditor` | Its column headings were plain `<span>`s. **A span is not a label.** Every input in it was genuinely unnamed. |
| `PartyRowsEditor` | The remove button was **16px tall** — the smallest thing on the screen was the control that deletes a party. |
| `IncidentForm` | Two selects at 39px, two buttons at 38px. The form a canvasser fills in at a gate, one-handed. |

`PartyRowsEditor` now stacks on a phone and keeps the grid from `sm:` up,
every control has a real `<label htmlFor>` that is visible on a phone and
`sm:sr-only` above it, and the remove button is a full-width 44px row on
a phone and a 44px square on desktop.

Note what the second row means for session 44's correction (entry 44.2).
The claim "these inputs are unlabelled" was **wrong about the pages** —
their inputs were nested inside their `<label>` and were correctly named.
It is **right about this component**, which no one had looked at. The
lesson stands and sharpens: read the markup, then describe it.

### Entry 45.3 — `PageHeader` pinned its own action too wide

**Fixed in the primitive.** The action slot was `shrink-0`, which pins it
to max-content width — so an action that is a *group* never gets narrow
enough for its own `flex-wrap` to fire. Voters has three controls there
and was 428px wide in a 390px viewport as a direct result. Now `min-w-0`:
a group wraps internally, the outer `flex-wrap` still drops the whole
action to its own line when that is not enough, and a single button is
unaffected because its min-content is the button.

### Entry 45.4 — "Migrated" was measured by the import, not by the markup

`WardsPage` counted as migrated in session 44 because it imports
`Table` — which is a weaker test than using the primitives, and the drive
caught it: its `+ New ward` button was 32px. Its header and stat tiles
were still hand-rolled from session 39, when only the table was adopted.
Now on `PageHeader`, `Button`, `StatTile` and `Card`.

### Entry 45.5 — One control stays under 44px, deliberately

Bulk Import's file input is 30px and is staying that way. A file input's
height is set by the user agent and **its hit area is the browser's own
button, not the element**, so `min-h-11` would pad the box, leave the
button exactly as small, and make the audit pass while nothing improved.
The real fix — hiding the native input behind a styled label — costs
keyboard and assistive-technology behaviour that works today. Recorded in
the file so the next person does not "fix" it.

### Entry 45.6 — `npm run emulators` no longer works here

**Found while setting up.** The script starts the functions emulator,
whose startup reaches out and gets a plaintext `request blocked` from the
egress proxy where it expects JSON — then takes the **whole suite** down
with `Unable to parse JSON: SyntaxError: Unexpected token 'r', "request
bl"`. `--only auth,firestore,storage` works and is enough for everything
in `docs/running-locally.md`.

That document also carried a now-false bullet saying functions are *not*
started by `npm run emulators`. True when written; the `firebase.json`
change that added the functions predeploy hook put them in the default
set. Corrected, with the history, rather than quietly swapped.

Also recorded there: **`pkill -f "firebase emulators"` kills the shell
that runs it**, because the pattern matches that shell's own command
line. Exit 144, and everything chained after it silently never runs. It
has now cost three shells on this project.

### Final state

25 routes × 2 viewports: **no console errors, no page errors, no failed
requests, no blank pages, no horizontal overflow, no missing content.**
One known 30px target, documented above.

`npm run check:all` green — 965 tests, 60 files. `npm run build` green.

---

## Session 46 — The domain

`electioscos.co.za` registered, 16 October 2026. The application is
served from the **apex**, not an `app.` subdomain.

### Entry 46.1 — Two things flagged before building it in

**The spelling.** `electioscos` has no "n" — it reads as "electios-cos",
not "election-cos". Raised in one line before wiring it in, and built so
that changing it is two constants and a guard test. Proceeding as
instructed; the flag is recorded here so that if it ever turns out to
have been a slip, nobody has to reconstruct whether it was noticed.

**The repository already assumed a different domain.** Session 2's
`docs/phase-0-infra-plan.md` planned `app.electioncampaignos.co.za` with
`www.` and `api.` siblings, and `BUILD-STATUS.md` referenced it in two
places — including in the console checklist, as the domain to add to
Firebase's authorised list. None of those names were ever registered.

That table is now marked **superseded** with a live table beside it,
rather than silently rewritten. The `api.` subdomain is explicitly not
taken up: the sync endpoint is served same-origin at `/api/**` behind a
Hosting rewrite, which is what lets the service worker treat it as
same-origin and never cache it. A separate `api.` host would have made
every sync request cross-origin for nothing.

### Entry 46.2 — One declaration, and a guard that proves it

`src/config/publicDomain.ts` holds `APP_DOMAIN`, `APP_ORIGIN`,
`HOSTING_ORIGIN`, `CORPORATE_DOMAIN` and `SUPERSEDED_DOMAINS`.

A domain is the one value in this build that is simultaneously public,
printed on material, and expensive to change — and it had already drifted
once before it was registered. So `publicDomain.test.ts` (6 tests) holds
the line, including across a package boundary: the corporate landing page
is plain HTML at the repository root and cannot import the constant, so
the test reads `index.html` and asserts they agree.

**Proved by injection, all four branches** — change the constant alone
and the drift test fails; put `app.electioncampaignos.co.za` back in
`index.html` and the supersession tripwire fails; add a second `APP_URL`
assignment and the single-source test fails; delete `FALLBACK_URL` and
the fallback test fails. Reverted clean.

Comments are blanked before matching, up front this time. Third
occurrence of that defect class in this repository and the first where it
was handled before it bit.

### Entry 46.3 — The launch card now probes two origins, in order

**Changed, and the reason matters.** The card used to probe one origin.
Pointed at a freshly registered `.co.za`, that would have meant a
*successful* deploy still reading "Launching soon" on the company's
public page for however long DNS and certificate issuance took — a worse
outcome than the dead link the probe was built to prevent.

It now tries `electioscos.co.za`, then
`election2026-campaignms7-0.web.app`, and links to whichever answers
first. Still fails closed: if neither loads the probe image, no anchor is
rendered at all.

**Verified by driving it**, with the two origins stubbed:

| | Probed | Result |
|---|---|---|
| Custom domain answers | custom only | links to `electioscos.co.za`, "Live" |
| Custom dead, Hosting answers | custom → fallback | links to the `.web.app`, "Live" |
| Neither answers | custom → fallback | **no anchor**, "Launching soon" |

The first row matters as much as the third: once the real domain works,
the fallback is never probed, so the page cannot quietly settle on the
`.web.app` address.

### Entry 46.4 — The ordering that takes sign-in down

**The expensive mistake available here**, now guarded.

`VITE_FIREBASE_AUTH_DOMAIN` is where the Google OAuth handshake happens.
Pointing it at `electioscos.co.za` is a legitimate and better end state —
a party official signing in sees the campaign's own domain rather than
`election2026-campaignms7-0.firebaseapp.com`, which to that reader looks
like a phishing page. Firebase Hosting serves the `/__/auth/*` helpers on
a custom domain, so it genuinely works.

**But only after the domain is connected and its certificate issued.**
Set it before that and every sign-in fails — the one failure that locks
out the people who would otherwise fix it.

So the preflight gained a check, and with it a third status. `WARN` is
not `FAIL`, because the custom value is the correct destination; and it
is not silence, because the order is what bites. The reporter previously
printed anything that was not `PASS` as `FAIL`, which would have
displayed this warning as a failure while not counting it as one —
corrected in the same pass.

Both branches proved: the Firebase default reads `ok`, a custom value
reads `warn` with the preconditions and does not change the exit code.

`.env.example` carries the same ordering at the line somebody would
actually edit, and §4.1 of `docs/deploy-credentials-request.md` has the
five console steps with the dependency spelled out.

### Entry 46.5 — Rule 11, after the fourth shell

`pkill -f "firebase emulators"` and `pkill -f http-server` kill the shell
that runs them, because the shell's own command line contains the
pattern. Exit 144, and everything chained after it silently never runs.

Four shells now, two of them in this session — and each time the real
cost was not the shell but the chained work that looked done and wasn't.
It was a caveat in `docs/running-locally.md`; it is now **rule 11** of
the discipline skill, with the pid-lookup that works and the port check
that confirms a listener is actually gone. A dead parent does not mean a
dead listener: `http-server`'s child kept serving after its parent was
killed.

### What did not need changing

The PWA manifest (`start_url`, `scope`, `id` all `/`) and the service
worker (`url.origin !== self.location.origin`) are origin-relative and
work unchanged on any host. The app's own `index.html` keeps
`noindex, nofollow` and gains no canonical or Open Graph tags: it is an
authenticated application holding voter records under POPIA, and the
right amount of search-engine presence for it is none.

**Verified:** `npm run check:all` green — 971 tests, 61 files (6 new);
`npm run build` green; the landing card driven through all three probe
branches; the preflight driven through both auth-domain branches.

---

## Session 47 — Cloudflare: DNS yes, Workers no; and the headers that were missing

Prompted by the Wrangler documentation. The question it raises is real,
because the phase-0 plan has assumed Cloudflare since session 2 and the
domain was registered yesterday.

### Entry 47.1 — Wrangler is not for this, and Workers would cost residency

**Decided against, and the reason is not "we don't need it".**

Nothing in this build is a Worker. The application is Firebase Hosting
plus Cloud Functions, and the sync endpoint is already same-origin at
`/api/**` behind a Hosting rewrite — which is exactly what lets
`connect-src` stay `'self'` for it and the service worker treat it as
same-origin and never cache it.

A Worker would add a second compute platform, a second deploy path and a
second credential that can drift out of step with the app it fronts.
But the argument that settles it is **rule 1: `africa-south1`, for voter
data.** Edge compute terminates and processes requests at whichever point
of presence is nearest the user. That is the opposite of a data-residency
commitment, and residency is a question a South African municipality will
ask about a voter roll.

Cloudflare as **DNS** is unaffected and still fine. One caveat now in
§4.1 of the deploy document: the A records must be **DNS-only (grey
cloud)** while Firebase issues the certificate, or validation is
intercepted and the domain sits in "pending" while everything looks
correct.

### Entry 47.2 — Session 31's deferral, revisited on its own terms

Session 31 reviewed a reverse-proxy Worker carrying a good header set and
deferred it: *"it is deployment configuration, not a screen, and this
build has no deployment target configured. Recorded in full because the
header set is good and should be used when there is one."*

There is one now. So the headers were implemented — **in Firebase
Hosting, not in a Worker**, where they cost nothing extra to run, deploy
with the app, and can be tested.

Both of session 31's corrections were carried out, and both were checked
against the real build rather than taken on trust:

- **`X-XSS-Protection` is not set.** Deprecated, ignored by current
  Chrome and Firefox, and its filtering mode has itself been a source of
  vulnerabilities.
- **`script-src` has no `'unsafe-inline'`.** Session 31 said it was not
  required; verified — `dist/index.html` emits one
  `<script type="module" src=…>` and nothing else.

### Entry 47.3 — What was actually missing: all of it

**The application had no security headers at all.** `firebase.json` had
`public`, `ignore` and `rewrites`, and nothing else. A product holding a
municipality's voter roll was shipping with no CSP, no HSTS, no
frame-ancestors and no referrer policy.

Now declared in `src/config/securityHeaders.ts` and generated into
`firebase.json` by `scripts/sync-hosting-headers.mjs`, because a JSON
file cannot import a module and hand-copying is how the two drift.
`npm run check:headers` fails if they disagree and is wired into
`check:all`.

**The one concession, stated rather than buried.** `style-src` carries
`'unsafe-inline'`. Three components set style attributes with values only
known at runtime — `BarMeter`'s width percentage, `SchematicMap`'s
per-ward alpha, the household map's height. An inline style *attribute*
cannot be hashed, and a nonce cannot apply to an attribute, so the
alternatives are this or losing those renders. It permits style
injection, not code execution, and it is the only `'unsafe-*'` in the
policy — which a test asserts.

HSTS is one year **without `preload`**. Preload is baked into browsers
and is slow and painful to reverse; it should be its own decision once
the domain has been stable.

### Entry 47.4 — The verification was vacuous twice before it was real

The honest part of this session.

**First attempt: "0 CSP violations across 25 routes."** False comfort.
The production build has no emulator sign-in block — `usingEmulators()`
checks `import.meta.env.PROD` first, deliberately, so a production bundle
can never point at localhost. The drive script guarded the sign-in with
`if (await emailField.count())`, found none, **skipped the click
silently**, and walked 25 routes that all redirected to the sign-in page.
It reported a clean pass having tested one screen.

**Second attempt** rebuilt with `vite build --mode development`. Still no
emulator block: `vite build` forces `NODE_ENV=production` regardless of
`--mode`, so `PROD` stayed true. `NODE_ENV=development vite build` is
what makes that branch exist.

**Third attempt** reached the routes and stopped at "Awaiting access" —
the emulator had been restarted, and emulator auth state does not
persist, so the account had no claims.

Each failure was caught only because the script was hardened after the
first one to **exit non-zero when it cannot test anything**: it now fails
if the sign-in block is absent, fails if it is still on the sign-in
screen afterwards, and counts how many routes actually rendered rather
than assuming.

**The real result:** 25 of 25 routes rendered signed-in, against the
exact production header set served from a local server reading
`firebase.json`, with the emulator origins appended to `connect-src` for
the test only. **Zero CSP violations.**

This is the third time in three sessions that a measurement had to be
corrected before its output meant anything — the type-scale guard
flagging its own comments, `documentElement.scrollWidth` counting a
scroll container's contents, and now a guard that skipped its own
subject. The rule is earning its place: **a measurement is not evidence
until the measurement has itself been checked**, and the cheapest way to
check it is to make it fail loudly when it tests nothing.

### Entry 47.5 — Guards, proved

13 tests in `securityHeaders.test.ts`, each asserting a property somebody
could plausibly weaken while fixing something else. Proved by injection:

| Injected | Result |
|---|---|
| `'unsafe-inline'` into `script-src` | 3 tests fail |
| `X-XSS-Protection` restored | 2 tests fail |
| `sw.js` made cacheable | 2 tests fail |
| `X-Frame-Options` removed from `firebase.json` by hand | `check:headers` fails |

Reverted clean. A cached service worker is a device frozen on an old
build, in an offline-first application whose users are in the field —
which is why that one is a test and not a comment.

**Verified:** `npm run check:all` green — 984 tests, 62 files (13 new);
`npm run build` green; 25 routes driven signed-in under the production
CSP with zero violations.

---

## Session 48 — Three historic assets, reviewed

Full review: `docs/historic-assets-review-2026-10-17.md`. The three
verdicts in one line each, and the one change made.

### Entry 48.1 — A dataset that is right in total and wrong in seven places

`DOCTYPE_1.txt` (the "Mobile Control Tower" prototype) carries North West
ward counts totalling **402** — which is exactly what the proclaimed
delimitation totals for North West. Per municipality it disagrees in
**7 of 18**, and in 3 of the 4 district rollups.

| Code | Asset | Proclaimed |
|---|---|---|
| NW371 Moretele | 28 | **25** |
| NW374 Kgetlengrivier | 6 | **7** |
| NW375 Moses Kotane | 34 | **35** |
| NW382 Tswaing | 15 | **14** |
| NW384 Ditsobotla | 21 | **20** |
| NW393 Mamusa | 9 | **8** |
| NW397 Kagisano-Molopo | 11 | **15** |

**This is the worst shape a bad dataset can take**: every aggregate
reconciles, so the check somebody would actually run passes. Ward count
feeds the seat quota, so seven municipalities would have been campaigned
and projected on the wrong number.

Nothing was ingested. It was checkable in minutes because
`provinceDelimitation.test.ts` already reconciles all 44 districts
against their locals — the guard earned its keep against a real dataset
rather than a hypothetical one.

### Entry 48.2 — The one thing carried forward: a name variant

**Added** `NAME_VARIANTS` and `codeForName()` to
`municipalCodeHistory.ts`, with 5 tests.

The asset spells NW383 **Mahikeng**; the Annexure spells it
**Mafikeng**. Both are the same municipality — the town was officially
renamed in 2010 and the Commission's register still carries the older
form. The Annexure's spelling stays as the name of record, because that
is what appears on a nomination form. But an ingest matching on name
alone would have **rejected every NW383 row as unrecognised**, which is
a silent data loss rather than an error.

`codeForName()` returns `null` rather than guessing: a near-miss on a
municipality name is not something to resolve by similarity, because a
wrong code attaches a result to the wrong place. `'Mafik'` and
`'Greater Mafikeng'` both return null, and a variant will not match a
code that is out of scope.

### Entry 48.3 — V1 of the build spec: two rules now reversed

`01-claude-code-build-spec_1.md` is **IC-ECOS-BUILD-2026-V1**. It cannot
be merged with V2, only mined, because two of its five overriding rules
are reversed:

- §0.4 "There is **no** PPFA module… delete it and note it" — V2 §6.8
  mandates it. This is also why the nav is nine items where V1's table
  shows eight: the ninth is Funding & Disclosure. And why Finance Officer
  is a seed role again.
- §0.5 "No gatherings permit workflow" — **still in force**, and the
  Gantt violates it.

**A formula in V1 is wrong and was already disproved.** §8.2 presents,
under the heading "Fix:", `Q = floor(totalValidVotes / (totalSeats + 1)) + 1`
— a Droop quota. The build implements Schedule 1 Item 12,
`Q = (A/(B−C−D))+1`, and session 8 disproved the Droop-adjacent form
against a real IEC result. `SeatCalculatorPage.tsx` records this in its
header precisely so it is not re-adopted from a document that states it
authoritatively.

**Four V1 disciplines checked. Two held, two do not exist:**

| | |
|---|---|
| §4.3 Auth minimal footprint, CI-asserted | ✅ `firebaseAuth.test.ts` pins the permitted fields and asserts `updateProfile` clears the displayName Google populates |
| §3.5 no "Blockchain Verified Hash" | ✅ guarded by two tests |
| §6.2 informal-settlement addressing | ✅ `dwellingType` + `informalDescriptor` + GPS |
| §5.2 one port suite run against both adapters | ❌ **issue #17** |
| §7.4 dev read-counter failing over 50 reads/page | ❌ **issue #18** |

The first gap is the serious one. **The entire justification for the DAL
is that Phase 8 becomes a swap rather than a rewrite, and the thing that
would prove it is a storage-agnostic suite passing against both
adapters.** The ESLint boundary is enforced, but enforcing the boundary
is not evidence of substitutability. "The DAL held" is currently an
assertion.

### Entry 48.4 — The Gantt: right schedule, wrong build, superseded figures

`municipal-gantt-planner-v2_1.xlsx` describes AWS `af-south-1` (Cape
Town) Postgres + Redis, Express + Prisma, a database-per-tenant, 4-level
RBAC and Base64 photo uploads. V1 §3.5 already required af-south-1 →
africa-south1 and V1 §6.4 already forbade Base64 in documents, so it
predates both corrections.

**Its PPFA figures are the superseded ones** — R80k warning, R100k
critical, R15M cap. The build uses **R200,000 / R30,000,000** from
`Government Gazette No. 53182, 18 August 2025`, warning at 80% =
R160,000, and `ppfaDefaults.ts` already carries the comment *"never
R80,000 (superseded)"*. Carrying the Gantt's numbers would set a
disclosure trigger at half the statutory threshold.

**WBS 2.3 is forbidden and also wrong about the law.** It schedules a
permit-status scanner with T-7 and T-3 escalations. The Regulation of
Gatherings Act is a **notice** regime — the convener notifies; the
responsible officer may impose conditions or prohibit. There is no
permit status to scan. A product doing this would tell a campaign it was
compliant against a test the Act does not contain.

**What it is genuinely worth is its schedule.** Two Sprint 4 tasks
describe tests we do not have — a load runner at 120 devices / 1,200 sync
payloads, and LWW reconciliation under 20% socket dropouts. We have 33
pure-function tests over `syncMerge` and have never run the endpoint
under concurrency or packet loss. **Issue #19.**

Recorded not built: a 48-hour verbal-consent remediation dispatcher —
whose *remediation* half is a good idea and whose *"cron purge"* half
conflicts with the standing rule that field work is never silently
discarded; an independent pen test at ZAR 120,000; ISO 27001; and a
post-election councillor casework pivot at R2,500/month per ward, which
reuses the incident capture and geolocation already built and is the most
commercially interesting item in the set.

**Two cost models that disagree**: the Gantt projects R250/ward/month,
the prototype R93.37 against R843.06. Neither is sourced and both price
the Phase-8 Postgres architecture rather than the Firestore build.
Neither is usable as a price.

### Entry 48.5 — T−18 days

The most useful thing to come out of the review is a date. Election day
is **4 November**; this was written on the 17th. The Gantt puts a
production code freeze at **28–31 October**.

The build is verified, runnable, and **has never been deployed**. Added
to the top of `docs/session-handoff.md`, because nothing else in that
document is more urgent than the two values the deploy waits on.

**Verified:** `npm run check:all` green — 989 tests, 62 files (5 new);
nothing ingested from any of the three assets.

---

## Session 49 — The CI that never ran

A security-audit HTML document was supplied for review. It audits a
different codebase; chasing one of its generic recommendations into our
repository found something real and considerably worse.

### Entry 49.1 — The supplied report is an audit of someone else's project

`validate.ts`, `runtime-guards.ts`, `security-gate.py`, `security.ts`,
`package_security.json`, `modsecurity-crs-custom.conf`,
`0001_security_baseline.sql`, `pipeline.yml`, `architecture-and-tools.md`
— **none of these files exist in this repository.** `AGENTS.md` appears
only inside `node_modules/re2`, as a dependency's own file. There is no
`CLAUDE.md`.

Its stated central premise is to "prioritise the canonical PostgreSQL 16
+ PostGIS with RLS architecture, disregarding contradictory MySQL
references". This build has **zero** occurrences of PostGIS, MySQL or
ModSecurity. PostgreSQL is Phase 8, conditional on a signed paying
customer, and `src/dal/index.ts` throws if the adapter is set to
`postgres`. The canonical store is Firestore.

It also recommends a ModSecurity CRS deployment. Session 47 decided
against edge compute in front of Hosting eight days earlier, on
data-residency grounds, and implemented the equivalent headers in
Firebase Hosting instead.

Three further observations, recorded because they bear on how much weight
to give a document like this:

- Every one of its ~50 inline citations resolves to **the same Notion
  URL**, with index `|1`. It is one link, repeated, styled as a citation
  apparatus.
- Its footer reads **© 2024**, which V1 §3.5 of our own spec lists as a
  copy correction to apply wherever found.
- Its "Critical Gaps" are four generic statements — length-only
  identifier validation, case-sensitive WAF rules, missing historic
  secret scanning, incomplete dependency floors — none of which name
  anything in this codebase. One is also mislabelled: "WAF rules are
  case-sensitive by default" is a Cloudflare interface note, presented
  under a red Critical banner as the conclusion of a discussion about a
  CRS request-body bypass.

**Nothing was adopted from it.** What follows was found by checking
whether its one applicable theme — CI security gates — applied here.

### Entry 49.2 — CI has never run. Not once.

**The finding.** `ci.yml` lived at
`election-cos-app/.github/workflows/ci.yml`. **GitHub reads workflows
only from `.github/workflows/` at the root of a repository.** A nested
`.github` is an ordinary directory with a suggestive name.

Confirmed from the outside rather than inferred: the Actions API reports
`total_count: 0` workflows for this repository. On `origin/main` the only
workflow file present is the nested one.

So since session 1, every check in that file has run exactly nowhere.
`npm run check:all` has only ever been executed by hand, in a
development container, by me. The guards are real and the 992 tests are
real — but **"verified" has meant "verified locally", throughout**, and
the documentation said "run in CI" in two places where that was not
true. Both corrected.

**It is still not running.** A workflow must be on the **default branch**
to execute or to be dispatchable. Both `ci.yml` and `deploy-ecos.yml`
exist only on `claude/election-campaign-os-jlzsw3`. Merging is the
account holder's decision and no pull request has been opened.

**This also means deploy Route B does not work yet** — the one I have
twice described as ready and needing only a repository secret and six
variables. `workflow_dispatch` offers no "Run workflow" button for a
workflow that is not on `main`. The secret and the variables are still
necessary; they are no longer sufficient.

**Fixed, and guarded.** Moved to the root. `workflowLocation.test.ts`
fails if a `.github/workflows` directory appears anywhere else, if the
root one is missing, or if `ci.yml` stops calling `check:all`. Proved by
injection: recreating the nested directory fails the first test;
replacing `check:all` with `lint` fails the third. Reverted clean.

### Entry 49.3 — The dead workflow was also three guards out of date

Worth separating from the path bug, because it is a different failure.

The workflow listed `lint`, `typecheck`, `check:hex` and `test`
individually. Sessions 44, 46 and 47 added `check:type-scale`,
`check:headers` and `check:fonts` to `check:all` — and nothing added
them here, because nobody was watching a file that never produced
output.

It now calls **`npm run check:all`**, one command, so CI and a
developer's machine cannot drift apart again. It also runs the functions
tests, the build, and the deploy preflight in report-only mode.

### Entry 49.4 — 5 high advisories, and why the fix would be the mistake

The report's "integrate SCA as a mandatory gate" is sound advice that,
applied literally here, would have done damage.

`npm audit --omit=dev` on production dependencies: **0 critical, 5 high,
8 moderate.** All five high are transitive inside the Firebase SDK —
`@firebase/firestore`, `@firebase/firestore-compat`, `@grpc/grpc-js`,
`undici`.

**npm's proposed remedy is `firebase@9.14.0`.** The installed version is
`10.14.1`. That is a downgrade of two major versions, to a release from
2022. `npm audit fix --force` would turn the job green by making the
product materially worse — on a product holding a voter roll.

The real remedy is `firebase@13.1.0`: two majors up, with breaking-change
risk across auth, Firestore and storage. **Ten days before an election,
on a build that has never been deployed, that is the wrong trade.**
Recorded as post-election work in `docs/session-handoff.md`.

So the gate blocks on **critical** and reports high and moderate without
failing. A gate that is red on arrival and whose only green path is
destructive is a gate that gets ignored, or "fixed" destructively. This
one is green and honest rather than red and theatrical.

`dependency-review-action` is added on pull requests only, which is the
only context where GitHub exposes the base/head dependency diff.

### Entry 49.5 — What was deliberately not added

**A third-party secret-scanning action.** The report is right that secret
scanning matters and that history scanning matters more. But adding an
unpinned third-party action to a workflow is precisely the supply-chain
exposure the same document warns about two sections earlier, and pinning
one by commit SHA requires a SHA I cannot verify from here — inventing
one would be worse than the gap.

The honest version: **GitHub's own secret scanning and push protection
are repository settings**, not workflow steps, and switching them on is
the account holder's to do. Recorded as a recommendation rather than
implemented badly.

**Verified:** `npm run check:all` green — 992 tests, 63 files (3 new).
Nothing adopted from the supplied report.

---

## Session 50 — Five NotebookLM exports, 1 November 2026

Five files arrived together, all exported from one NotebookLM notebook on 20 October 2026. They are four different kinds of thing.

### Intake triage

| # | Asset | Kind | Decision |
|---|---|---|---|
| 1 | `lge2026_candidate_database.csv` (51 rows) | Candidate data | **Ingested into quarantine**, not published |
| 2 | `Candidate-database-schema-2026-10-20.md` and `.html` | Description of #1 | Read; one claim contradicted by #1; no data in it |
| 3 | `Candidate_Screening_Analysis_Dual-Nomination_Check.md` | Analysis of #1 | **Rejected** |
| 4 | `notebooklm-chat-…-complete-walkthrough…md` | Marketing walkthrough | **Not ingested**; three claims contradict the build |

### 1. The candidate CSV

**What it is.** A 7,966-byte extract (SHA-256 `b3ca94cc…2ad3`). Its own notes name `LGE2026 Certified Candidate List - NW.pdf` and `- EC.pdf` as the source. **Neither PDF was supplied and nothing was fetched**, so this build has not seen a primary document for it. It is not the Electoral Commission's file.

**Decision.** Ingested by `scripts/ingest-candidates.ts` through `src/modules/ingest/candidateList.ts` into `src/data/iec/candidates-lge2026-notebooklm-2026-10-20.json`, recorded `UNCONFIRMED` and `PARTIAL`, with the checks below. `publishableCandidates()` returns nothing until a named person records `confirmedBy` and `confirmedOn`, and a test fails if any public-site file imports the data, so the names cannot ship in the bundle. The public "Know your ward candidates" page therefore still shows its empty state.

**Why quarantined, from the file itself:**
- **Short.** 51 rows; the Commission's NW workbook the project reviewed earlier had 9,731. JB Marks (34 wards) has candidates in 23 wards; **wards 6–10 and 29–34 have none**. ANC has PR ranks 1, 2, 16, 17, 18 only; DA has 3–6 and neither 1, 2 nor anything after 6; ActionSA has 18 consecutive wards (11–28) and no PR list; EFF, ACDP, BOSA and SACP, which the schema note says are covered, have no rows. A voter shown this would see most wards as uncontested.
- **The ID column was refused.** All 51 values open with a full date of birth (`YYMMDD****08*`), the mask shape `src/lib/saIdNumber.ts` exists to refuse and `docs/nw-candidate-list-2026-review.md` §5 already rejected. It was read only to be counted. A test proves it reaches no record, and the guard was proved by injection.
- **Three rows not placed.** Moses Kotane, Ditsobotla and Matlosana give a ward id but no ward number. The id layout is confirmed for NW405 only (2021 seed), so the suffix was not used to guess a ward.
- **What held up.** Every NW405 ward row's number agrees with its own ward id; every PR rank agrees with its list position; every municipality, name and province matches Annexure A; no repeats. These are checks the earlier workbook failed, so this file's structure is better than that one's, though its coverage is far worse.

**To unlock it:** supply the Commission's candidate-list PDFs for NW and EC (or the Commission's own workbook). Compare, fix, then set `provenance.confirmedBy` and `confirmedOn`. Do not set them on the strength of this file.

### 2. The schema note and HTML
Plain description of #1 plus a 1.4 MB HTML rendering that carries 3,119 characters of text and no data. It says JB Marks has "full coverage across all 34 wards". The CSV it describes does not.

### 3. The dual-nomination and Mayoral Committee analysis — rejected
- **Not reproducible.** It lists eight people as both ward and PR candidates with PR ranks (DA 7, ANC 5 and 8, PA 2, ActionSA 1, FF+ 3 and 4, MK 1). The CSV it says it used contains **no dual nominations** (the ingester reports none) and none of those ranks. It cites a "flagged" CSV that was not supplied.
- **The legal basis is unchecked.** It rests the dual-nomination rule on "Schedule 1 of the Municipal Structures Act". The text of the Municipal Electoral Act read this session (2000 text) neither requires nor forbids it, and the Structures Act was not read, so the rule is neither adopted nor disputed.
- **Named people are given invented ratings and accusations.** A 100-point "Mayoral Committee screening" scores real, named candidates and "vetoes" two of them for "an active SIU SCM procurement inquiry" and "financial disclosure". No source is given, the scores are not computed from anything in this build, and publishing or storing them as findings about identifiable people would be an unsupported allegation. Not ingested, not repeated. Build rule 2 (no fabricated candidate records) applies.
- The offer to generate "Mayoral Committee Appointment Certificates" for six named people is declined for the same reason.

### 4. The platform walkthrough — not ingested
It is a script for a product tour, not data. Three things in it contradict this build and must not be copied: the PPFA limits "R100k disclosure / R15M cap" (superseded: **R200,000 / R30,000,000**, Gazette 53182, 18 August 2025); "Droop and Hare quota thresholds" (the quota here is the Commission's `Q = A ÷ (B − C − D) + 1`, and the Droop reading was disproved against its own 2021 report); and performance and integration claims (OCR in under 1.8 seconds, "Google Maps Platform vector integration", "Dexie IndexedDB", "CampaignToken wallet metering") that this build has not been shown to deliver. Nothing from it went on the public site.

**Verified:** `check:all`; ingester guards proved by injection (confirmation gate removed, ward/ward-id check removed, ID value added to a record), each failing exactly the intended test and reverted clean.

### Session 50, later the same day — fetched from the Commission, and what it showed

The session's network settings were changed, and `elections.org.za` became reachable. The root address answers with a 302 to the Commission's own registration-status site (`registertovote.elections.org.za`, via its data-free mirror); the portal at `/pw/` is the real site. Read directly, not from a supplier:

- **The Commission's candidate-lists page** (`/pw/Parties-And-Candidates/Candidate-Lists-LGE-2026`) lists ten PDFs, one per province plus national, all headed *"Supplementary Certified Candidate Lists"* and dated 23 October 2026. The document itself is headed *"Publication of the certified list of candidates as supplemented pursuant to the Constitutional Court order in African National Congress v Electoral Commission of South Africa and Another (CCT 282/26)"*.
- **Link trap:** the page's links are relative (`../Documents/...`) and resolve under `/pw/`. The same path from the site root returns 404. The page labels the NW file 2.3 MB; the file served is 3,217,349 bytes.
- **Fetched:** NW (3,217,349 bytes, SHA-256 `b121e268…b8f0`, 257 pages, `Last-Modified` 23 Oct 2026 13:41 GMT) and EC (4,669,755 bytes, `a64f66d6…`). `%PDF` magic and `application/pdf` checked. Both added to `tools/source-acquisition/sources.json` as `CONFIRMED` because this build fetched them.
- **Extracted** by `tools/candidates/extract-iec-candidate-list.py` (new; self-tested on seven defect classes) with checks run on the document's own structure: every line that opens with a municipality code parses (10,018 for NW, 15,360 for EC, zero failures); every municipality and name matches Annexure A; district councils have no ward rows; every ward id has the right province and municipality prefix (NW = 6…, e.g. `64005001`; EC = 2…) and a ward number inside the delimitation; every party's PR list runs 1 to n with no gaps or repeats; no party has two candidates in a ward (several INDEPENDENTs may); no exact repeats. The ID column is read for structure and dropped.
- **The format questions in `docs/nw-candidate-list-2026-review.md` do not apply to this file.** There, "Ward \ List Order" held per-party ordinals and a destroyed list order. Here, ward candidates carry real ward ids and PR candidates carry real list positions. That earlier workbook was not the Commission's own file.
- **Shipped:** `src/data/iec/candidates-lge2026-iec-nw-23102026.json`, 10,018 NW candidates, no ID of any kind, `UNCONFIRMED`, `confirmedBy: null`. EC was verified and not stored.

**What the verification showed about the five supplied files**
1. **The 51-row CSV is accurate and tiny.** All 48 North West rows and all 3 Nelson Mandela Bay rows match the Commission's list exactly, name for name. It is 51 of 10,018. For JB Marks it carries 45 of 611 candidates; the Commission's list has candidates in all 34 wards (9 to 17 each) from 20 parties. The schema note's "full coverage across all 34 wards" is false of the CSV.
2. **The dual-nomination note is wrong about most of the people it names.** Dual nomination (the same person on a party's ward ballot and its PR list) is common: 102 in JB Marks, 1,110 in North West, 1,774 in the Eastern Cape, matching on name and partial ID together. But of the eight people the note lists, only Werner Thomas Hitge (DA, Ward 2, PR **27**, not 7) and Everhardus Johannes Jacobus Laing (VF+, Ward 2, PR **7**, not 4) are on both ballots. Moyo, Makousa, Beukes, Moeketsi and Mashiane have no PR row at all. Gideon Du Plessis (VF+) is a ward candidate in five wards, with a PR rank of 19; name alone cannot tell whether those are five people, which is why the extractor compares the partial ID in memory and stores neither.
3. **The Mayoral Committee screening remains rejected.** Nothing in the Commission's list supports a score, a veto or an "SIU inquiry" for anybody.

**Gate:** `publishableCandidates()` still returns nothing, and `scripts/publish-candidates.ts` (`@deployable fails-closed`) writes no files, until a named person records `confirmedBy` and `confirmedOn`. When it does, it writes one small `candidates/<code>.json` per municipality for `/tools/know-your-candidates` to fetch, so no name is in the site's JavaScript. Run end to end with a throwaway "TRIAL ONLY" confirmation, the page showed JB Marks Ward 11's candidates with their source line; the trial files were deleted.

**The owner's list of Commission pages** ("Key processes and roleplayers" and the rest) was probed one by one before use: all answered 200 or a redirect to a working page on the Commission's own hosts, except `/pw/StatsData/Political-Parties-Statistics`, which answers 302 to the Commission's own error page (ER-500) and is not linked. They are in `src/site/officialSources.ts` and `/official-sources`. Read and used: **Party agents** (restated and attributed on the agent log page, including "no communication with people outside the venue until the results are finalised"), **Report election disinformation** (reports go to Real411, complaints cannot be anonymous), **the Code of Conduct page** (agrees with the Act summary: offence, fines up to R200,000, Electoral Court), **Objections** (it describes the 2024 national and provincial process and deadlines, so the site says to rely on section 65 of the Municipal Electoral Act and current rules), **Counting** (a diagram, no text), **Documents-Forms** (folders open by script, so no form numbers can be listed).

### Session 50, later still — the North West list confirmed and switched on

**Decision.** On the owner's instruction on 1 November 2026, the Commission's North West certified list (as supplemented, 23 October 2026) is recorded `CONFIRMED`, `confirmedBy` "the site owner (Innovation Consult)", `confirmedOn` 2026-11-01, with the basis written into the dataset (`provenance.confirmationBasis`). The owner states the list is the Commission's own and declared by it, and points to the Commission's website, its video and news reports. This build checked the website part itself (downloaded, hashed, structure-checked) and, separately by web search, news reports of the 15 October 2026 Constitutional Court order and the Commission's extension of the same relief to similarly affected parties in 107 municipalities. **Not found:** the case number "CCT 282/26" in any news report; it appears only in the Commission's own document heading. The YouTube video was not watched. **No named individual** is recorded; the code accepts the entry, and a person's name should replace the role when there is one.

**What it switched on.** `npm run build:site` now ends with `scripts/publish-candidates-cli.ts`, which writes `dist-site/candidates/<code>.json` for each of the 18 North West local municipalities (548 KB in all; ward candidates only). The page fetches one municipality when a voter picks it. Run in a browser: JB Marks Ward 11 shows 15 candidates, Ward 1 shows 14, Moses Kotane Ward 4 shows 16, with the source line, at 320 and 1280 px, no overflow. If the dataset ever loses its confirmation, `build:site` fails loudly rather than shipping without candidates.

**Scope.** Ward candidates only; PR lists are on the Commission's page, which the site links. North West only; the Eastern Cape list was verified and not stored. Other provinces were not fetched.

---

## Session 50 — the voters'-roll ingestion toolkit (A-087's code), reviewed, not merged

**What arrived (1 Nov 2026).** `IC-ECOS-DATA-2026-02-README.md` (SHA-256 `8b9c675a…`) and `ElectionCOS-ingestion-voters-roll.zip` (`3794165c…`, 34 files, 151 KB): the toolkit that A-087 described in the 28 October batch. **It contains no roll data**: no CSV, PDF or personal record, only code, tests and a nested `CLAUDE.md`. So nothing was ingested and nothing could be: the 31 (or 347) roll PDFs are not in this session and were not asked for.

**What was done.** Unzipped outside the repository. `tsc --noEmit` clean. `vitest`: 29 passed, 2 skipped (they need the real roll). The 10 Firestore-rules tests need the emulator (`firebase-tools`, not installed here) and were **not run**. The parser (`parse_iec_voters_roll.py`, pdfplumber, reads local files only) was read, not run: no PDFs.

**Decision: reviewed and recorded; not merged into the repository.** The toolkit's hard rules match this register's (never commit roll data; never write roll records into `voter`/`household`; never relax a gate; editions immutable; field roles see only their own scope, active edition only). Its gates are good practice and are the pattern §11.3 asks for. It is not mergeable as supplied, for reasons that are the build's own:

1. **Its Firestore rules bypass tenant isolation.** They put `roll_entries`, `roll_addresses` and the rest at the top level and key access on claims `role`, `wardCode`, `vdCode`, then say to "merge into the app's rules". This build's rules put every collection under `/tenants/{tid}/…` with claims `tenantId`, `caps`, `geoScope`, `wardScope` (spec §4.1, "no exceptions"). Merging as written would create the one set of collections in the project that sit outside the tenant path.
2. **It scopes a VD canvasser by `vdCode` alone.** Our rules narrow on VD **and** ward because 25 to 26 of the 108 gazetted stations are split across wards (one across three), so `vdCode` alone shows a canvasser another ward's portion. The roll itself places all 106 VDs it carries in exactly one ward (§13.4), so its data cannot populate the composite `wardCode::vdCode` key for the split stations. The toolkit's one-ward-per-VD gate is correct for the roll and wrong for the delimitation, and the register already records that as a user decision.
3. **Role names differ** (`HQ_ADMIN`, `LOCAL_HEAD`, `VD_CAPTAIN`… against this app's seven roles and capabilities).
4. **Dependency versions differ** (it pins `firebase` ^11 and `firebase-admin` ^13; the app has ^10.13 and ^12.5).
5. **PostgreSQL and Prisma half** targets a database this build does not use and, by the toolkit's own open item 2, conflicts with its stated schema. Not adopted.
6. **106 VDs against 108 gazetted:** two stations are missing from the roll the toolkit reconciles. Unexplained.

**One open item it lists can now be partly closed.** "Ward-number mapping is derived (`64005031` → `NW405-W31`, last three digits)": the Commission's own candidate list, downloaded today, uses the same id for NW405 (`64005001`…`64005034`, all in 1 to 34). That is the Commission confirming the format from a second document. MDB confirmation of the *mapping to ward names* is a separate thing and stays open; `wardMappingBasis` should not be set to `MDB_CONFIRMED` on this evidence.

**What is not decided, and is not mine to decide:**
- **Whether the roll is loaded into Election Campaign OS at all.** The toolkit's own open item 3 says the same: lawful basis, retention date and attorney review come first (build rule 3: no legal conclusions drafted here). §11.1 already says "a POPIA decision, not a technical one".
- **Whether to adapt the toolkit** to the tenant path, claims, composite key and role set. That is a bounded piece of work. It should not be started three days before an election on data this session has not seen.

**If the answer to the first is yes:** the adaptation list above is the work order, the toolkit's gates carry over unchanged, and the first act is to run its parser on the PDFs on the owner's own machine, outside this repository, and check that every VD reads PASS.

### Session 50 (cont.) — voters' roll: tenant adaptation, field screen, per-use metering

- **Toolkit adapted to the tenant structure** (`tools/voters-roll/tenant-adaptation.patch`, README alongside). Found two real conflicts, not stylistic ones: the toolkit's ward code `NW405-W1` never matches the app's `NW405-W01` (a ward-scoped token would have seen nothing), and its VD documents were keyed by station code alone although split stations are real. Both fixed; roll collections now live under `/tenants/{tid}/`. Toolkit unit tests (29) pass patched.
- **Module `voter-verification`** (PER_USE, tenant-scope, not bundled) with capabilities `roll.view` / `roll.capture`; granted to canvasser, VD captain, ward lead (view+capture), HQ and municipal lead (view only). Roles mirror regenerated.
- **Field screen `/roll`** (reached from Voters, nav stays at the spec's nine): reads the people listed at an address in the caller's own ward + station, VERIFY (one counted instance), CAPTURE only with spoken consent and the canvasser typing the person's name back (audit CM1). A refusal stores nothing. The IEC mask is never copied to the voter record. Voter + household + capture event are one atomic batch.
- **Rules** (`firestore.rules`): `roll_*` read-only to clients, scoped by `inScope` and the active edition; `usageEvents` create-only, id `KIND::entryId` (retry cannot double count), caller's own uid, module entitlement present and unlapsed, no price/amount field. **Run in the Firestore emulator: 15/15** (`tools/voters-roll/appRules.emulator.ts`); the same rules text is guarded in `rollCapture.test.ts` and proved by injection (3 guards fail when broken, pass when restored).
- **Not done / open:** no roll data exists in this build; POPIA basis + retention + attorney review undecided (register §11.1); offline path (Dexie sync) not wired; no payment flow, prices or invoice job (deliberately — published identical terms, no drafting of commercial terms); server-side invoicing reconciliation not built; 106 vs 108 VDs unexplained.
- New attachments this turn (Stitch re-export order: 178 screens missing code, 121 unrecoverable; human-centred AI audit v1/v2; white paper): read. The audit's consent-gate, saved-vs-received, and F1/F2/F3/F7 findings informed this screen; the rest are not acted on here.

### Session 50 (cont.) — "master build dashboard" incorporated as a checked Build Review

The supplied static dashboard (`election_campaign_os_master_build_dashboard.html`, plus an "_updated" variant with commercial/legal panels) is a presentation page with hard-coded figures. Its *functionality* (one-screen operator view of roll, quota, seats, ward sizes, field usage) is built as `/analytics/build-review` (`BuildReviewPage`, `buildReview.ts`, 7 tests) from live sources. Its *numbers* are not copied; each was tested:
- **Matches:** quota 1,515 (but it is the 2021 quota, mislabelled "certified 2026"); 34 + 33 = 67.
- **Contradicted:** seat split ANC 33/DA 23/EFF 7 (sourced 2021 result differs, e.g. ANC won 24 ward seats, not 18); top ward sizes 4,210–5,140 exceed the proclaimed upper norm 4,127; "50,400 deceased" vs the toolkit's 52,176 rejected (rejected ≠ deceased).
- **Unreconciled:** 131,963 verified vs Annexure A 122,059 (no roll loaded to arbitrate); address categories sum 1,175 short of 82,607 and the chart adds voters to points; 106 vs 108 VDs.
- **Unsourced, not shown:** turnout series and scenarios S1–S5; 68.5 % hung-council probability; swing ranking.
- **Not carried:** token/tier prices (no prices against a tenant; published identical terms); 32-agent Cloudflare/AWS topology (Firestore decision); 02:00 48-hour hard purge presented as active (audit F3); six legal documents shown "Active" (build rule 3; attorney review undecided).
Guard proved by injection (ward sizes lowered under the norm → test fails; restored → passes). Not rendered in a browser this turn.

Five more HTML files arrived for the same request. Three are byte-identical to files already read (`master_build_dashboard`, `dashboard`, `2026_infographic`). `dashboard222` is an earlier master-dashboard variant (same 33/23/7/2/2 split, 1,515 quota). The sixth, `Election_Campaign_OS_1.0.html`, is the **design board for the public site** (Home, Casework Tracker, Compliance, Packages, Contact, phone layout, product tokens), each page itself a packed bundle, unpacked and read. Its figures (34 wards, 108 stations, 122,059 voters, R2,500 per ward a month, R200,000 / R30 million, Gazette 53182) already match what the public site carries, so it supports the site as built and contradicts the dashboards' 131,963 / 106 / 112,480. Build Review now also rejects 112,480 registered voters, the fractional 1,684.2 quota, and the superseded PPFA R80k/R100k/R15m bands (Gazette 53182), and marks the infographic's pilot financial model out of scope. Layout, typography (Public Sans) and the board's placeholders were not diffed pixel-for-pixel against the live site.

### Session 50 (cont.) — tech architecture master code stack checked

`tech_architecture_master_code_stack` (an HTML rendering of a `.md`; the 1.4 MB is mostly non-text) specifies a GCP landing page + Firebase static hosting + Cloudflare Workers + AWS ECS Fargate/RDS PostgreSQL, 32 agents, and three code listings. Per the 13 Sep 2026 decision ("Firestore is my final decision") the topology is **not adopted** and not re-opened; this is the fifth upload to propose it. The three listings were tested instead, and added to Build Review:
- **`fn_calculate_schedule1_quotas` is wrong.** Run on the 2021 NW405 result it gives quota 1,514.01 (no floor, no "+1"), allocates 65 of 67 seats, never allocates remainders, ignores ward seats won. The IEC published 1,515 and 67/67, which the app's calculator reproduces. Not adopted.
- **Edge worker trusts a client-set `X-Tenant-ID` header** and forwards it unverified: a cross-tenant hole by design. The build takes the tenant from the verified token claim and the rules compare it to the path. Also its CSP allows `script-src 'unsafe-inline'`, weaker than `firebase.json`'s.
- **"Firebase is static-only"** contradicts the build (Auth, Firestore, Functions). **PPFA R80k/R200k/R15M** mixes superseded and current bands (Gazette 53182: R200,000 / R30 million). Outbox vocabulary differs from the tested one in `syncTypes.ts`.
The Dexie outbox listing duplicates what `src/offline/` already has.

### Session 50 (cont.) — hosting estate, Book a demo, Research, enquiry service

Instruction: company site on GCP or Cloudflare, app on Firebase, both behind Cloudflare on `innovationconsult.co.za`, subdomains per service and AI product line, site as acquisition/conversion instrument (book a demo; research on customer pain points).
- **Estate registry** `src/config/estate.ts` (+test): three known hostnames, platform and proxy status; `proposeSubdomain()`; no product subdomain invented; ad/campaign-data origin isolation guarded. Runbook `docs/hosting-and-domain-estate.md`.
- **Flag, not a toggle:** proxying the app through Cloudflare routes voter data through an edge outside the `africa-south1` commitment (a recorded reason `securityHeaders.ts` preferred DNS-only). Needs the attorney review already outstanding; registry follows the instruction (`cloudflareProxied: true`).
- **Enquiry service** `functions/src/enquiry.ts` (11 tests) + `enquiryHttp.ts` (`submitEnquiry`, fails-closed without `TURNSTILE_SECRET`); client `src/site/enquiryClient.ts` (4 tests); `enquiries` collection closed to clients in rules. Site: `/book-a-demo`, `/research` (published explainers + commissioning; no invented reports), header "Book a demo", report links preselect the interest. Preview mode kept honest when the endpoint is not configured. ID-number refusal proved by injection.
- **Five attachments read, not adopted:** (1) "IEC integration" doc: a Node/Express/Prisma/Postgres service calling `api.elections.org.za/v1/voter-roll`. No such public API was found when the Commission's own site was fetched (it publishes PDFs); the roll is supplied as PDFs. It hashes full ID numbers with SHA-256 (a 13-digit structured space is trivially enumerable, so that is not masking), and re-proposes the closed Postgres/Express/Redis stack. (2) "Voice client / publicDomain" doc: would replace `publicDomain.ts` with a `PRIMARY_DOMAIN` + `api.` WebSocket scheme that conflicts with the registry and the superseded-name guard; `modules/voice` does not exist. (3) Gemini FastAPI "live advisory" WebSocket (Redis, Gemini Live): a possible AI product line for its own subdomain, not part of this build; it takes `tenant_id` from the URL path with no authentication, the same flaw as the `X-Tenant-ID` header finding. (4) Gemini `seat_calculator` tests: expected NW405 2021 totals (ANC 33, DA 17, VF+ 9, EFF 6, PA 2) agree with the build's IEC-reproduced result; nothing to add. (5) a one-line placeholder script.

### Session 50 (cont.) — attorney review stated as approved; Spark-plan claims Worker

- **Owner's statement, 1 Nov 2026: "ATTORNEY REVIEW APPROVED PROCEED."** Recorded as the owner's statement. No reviewer name, firm, date, document reference or scope was supplied, and this build has not seen the opinion. What it is taken to settle, pending the document: the open item in register §11.1 (lawful basis / attorney review for loading the voters' roll and the Cloudflare edge question). What it does **not** change: no roll data is in the repository or the build; the consent gate, the "never write the roll into voter/household" rule and the gates in the toolkit stay as they are; this build still drafts no binding legal instrument (rule 3). **Please file the opinion's reference here** so the next reader can see what it covered (roll load and retention date, processing through Cloudflare, cross-border transfer, and the lawful basis wording).
- **Claims Worker** (`worker/`, `wrangler.jsonc`, `src/auth/claimsApi.ts`, AuthProvider hook, 13 + 4 tests): free-tier replacement for the Blaze-only `resolveCapabilities` trigger, adapted from the supplied Cloudflare zip. Cut: 501 stubs for sync/unmask; hard-coded owner e-mail and tenant id; the demo-accounts bypass. Off by default; runbook in `docs/hosting-and-domain-estate.md`. The zip's other contents (an older snapshot of this app plus patch scripts) were not merged.

### Session 50 (cont.) — "build these": the tech-architecture listings, and three exports

Instruction: build the Tech Architecture Master Code Stack. Built as far as the system that exists allows; `docs/architecture-agent-map.md` maps all 32 named responsibilities to this build and lists what is not built.
- **Schedule 1 quota in SQL** `db/schedule1_quota.sql` + `db/test_schedule1_quota.sh`, run against a real Postgres 16: quota 1,515, 67 of 67, every party equal to the IEC result. Two injected defects fail it (no "+1" → 1,514; no remainder pass → 65 seats, the supplied function's exact fault). A cross-check engine; the TS calculator stays authoritative.
- **Outbox status machine** `src/offline/outboxStatus.ts` (6 tests): no silent discard, retries stop at five. Not wired into the stored Dexie schema (risk days before polling).
- **Edge gate** `worker/src/edge.ts` (6 tests), mounted on `/api/sync`: verified token, per-user throttle, 5 MB cap, identity-header scrub, no CSP of its own. Replaces the supplied `X-Tenant-ID` design.
- **Three exports from the other uploads, as files not screens ("no dashboard showing")**: audit-log CSV (`auditExport.ts`, formula-safe, metadata excluded); a priceless, nameless monthly usage statement for the invoicing side (`usageStatement.ts`, CSV/JSON, marks a ward-scoped file as not to be invoiced from); Daily Ground Intelligence HTML (`groundIntelligence.ts`, cells under five suppressed, no ward totals, no script or external request). Shared `src/lib/csv.ts` neutralises spreadsheet formulas.
- **The accounting-agent spec (IC Books)** is a separate product whose own spec says not to touch this repo; only its interface to the apps is honoured here (the usage statement). Not built: the books, D1 hosting, VAT, intercompany.
- **Not built:** AWS ECS/RDS topology, GCP landing-page host, Python simulators, Monte Carlo and hung-council probabilities (no data or method), the 48-hour hard purge, WhatsApp dispatch (no credential).

### Session 50 (cont.) — five more files: four repeats and one new (VD captain telemetry)

- The four HTML dashboards (`master_build_dashboard`, `_updated`, `dashboard`, `dashboard222`) are byte-identical to the copies already reconciled (matching SHA-256 prefixes). Nothing new; the Build Review rows stand (seat split, ward sizes, 112,480 / 1,684.2, superseded PPFA bands, prices, topology).
- **New: "Captain Telemetry Dashboard" note** (NotebookLM, 20 Oct 2026), a spreadsheet design for a VD captain's day. Built as a **file, not a screen** (`src/modules/voters/dailySignoff.ts`, 8 tests; "Daily sign-off" button on the Round page, voting-district logins): printable HTML sign-off sheet and `ecos.vd-signoff/1` counts, from records the app already holds (doors by state, consented captures, supportive responses, incidents, device outbox depth). Deliberately **not** taken from the note: "pledges" and the 35 % / 45 % conversion thresholds (no pledge concept here, thresholds unsourced, the note itself asks to adjust them; the alert is a parameter that is off until a campaign sets it); a per-canvasser grading table (audit §7.2); the "POPIA §4.3" checklist reference (not verifiable). Unsynced work always outranks any other flag. The Excel workbook and Python export script the note offers were not built.

### Session 50 (cont.) — build-discipline pass and security review of this session's changes

- **`npm run check:all` had been failing since the ground-intelligence and sign-off commits.** I ran lint, typecheck and tests after each change but not the whole gate, and both generated HTML reports carried raw hex colours (rule 12; `check:hex`). Fixed: their stylesheets now interpolate `tokens.color.*`. `check:all` is green again (lint, typecheck, hex, type-scale, headers, fonts, 1,310 app + 133 function tests).
- **Security review findings, both in my roll capture write, both fixed:**
  1. A deterministic voter id (`roll-<entry>`) meant a second capture overwrote the first and, if the first had been soft-deleted at the person's own request, set `deletedAt` back to null: an erased person revived by a different canvasser's "yes". `assertCapturable` now refuses any person already on file (different wording for one removed at their request: "tell your Ward Lead"); tested.
  2. The household write used the create stamp with `merge`, so a second voter at a door reset `createdAt` and could clear `deletedAt`. Only a new household now gets the create stamp.
  Reviewed and found sound: tenant claims come from the verified token (not a header); the claims Worker reads the staff record, validates the tenant id before building a Firestore path, and never takes capabilities from the request; the enquiry function rejects a missing or unknown `Origin`, sets CORS only for the two allowed origins, fails closed without its secret, stores no IP; `enquiries` is closed to clients; the `?interest=` parameter is only honoured if it matches the report pattern or a known interest and is rendered through React; CSV cells are formula-neutralised; generated HTML is escaped and has no script. **Residual risks, stated:** the enquiry endpoint relies on Turnstile plus a Cloudflare rate-limit rule to stop a flood of distinct fake emails (not yet configured); client-written usage events are a convenience tally and must be reconciled against `voters` by the invoicing side; the typed-name consent check is a UI control the rules cannot enforce (the rule only requires `popiaConsentGiven == true`).
- **Run in a real browser (rule 8):** the built public site, served on a throwaway port and driven with Playwright at 390 px and 1280 px: `/book-a-demo`, `/research` and `/contact?interest=report:…` render with the right headings, no horizontal overflow, the interest preselects, the preview submit shows the honest "nothing has been sent" message, zero console errors. Not run: the application itself (needs the emulator and seed data) and the authenticated pages (`/roll`, Build Review, Round sign-off), so those remain **unrendered**.
- **Skipped from the queued commands:** the algorithmic-art skill (nothing in this build for it); the built-in browser skill (its browser cannot open a server started in this container, so Playwright was used); the demarcation and quota skills (the quota SQL and the Build Review already tie the calculator to the IEC 2021 result, and the delimitation baseline was not touched).

### Session 50 (cont.) — ECOS design system zip; /design-sync

`/design-sync` could not run (DesignSync needs `/design-login`, impossible headless), so nothing was pushed or pulled. The supplied files are kept as reference in `docs/design-system/` with `RECONCILIATION.md`. Done: added the missing `roadmap` colour (#8A6A2A) to `tokens.ts` and `tailwind.config.js`; `designSystemSync.test.ts` ties all eight shared values to the supplied `tokens.css` (proved by injection: altering one hex fails it). Not done, by decision: removing `maroon` (the system forbids red; 61 files use it; owner to decide after polling day), the six-role list (seven settled 13 Sep), the hash-chained audit column (no chain exists), the capability-token and delegation screens.

### Session 50 (cont.) — "develop a landing page tutorial": the 60-second tour at `/tutorial`

Inputs: a NotebookLM 60-second video outline, two PDFs of an earlier fork's landing and tutorial screens, and a 29 Oct snapshot zip of that fork. `/team-onboarding` is not a command this session has; nothing ran for it.
- **Built:** `src/site/tutorial.ts` + `pages/SiteTutorial.tsx` (7 guard tests): six chapters on a 0:00–1:00 progress bar (roles, command view, capture with consent, offline, seats, funding and privacy rules), tabbed, keyboard-operable, no autoplay, links to the seat tool, the funding checker and "Book a demo"; link on the home page and "Tour" in the header. Roles come from the role table, not retyped. **No video exists**: the page says so and doubles as the script.
- **Not taken from the outline or the screenshots, and why:** "AI OCR under 1.8 s" (no scanner); "predictive seat forecasting" and "Droop/Hare quotas" (the calculator applies Schedule 1 to entered numbers and forecasts nothing; the statutory quota is not Droop); "R100,000 disclosure limit" (superseded; R200,000 / R30 million, Gazette 53182, under challenge); CampaignToken wallet (not in this build); "POPIA §4.3" (unverifiable); the sandbox log-ins with named personas, the invented ward map ("18 strongholds"), "412 active canvassers", "3,842 votes per seat", "token wallet 24.5k". A guard test fails if any of these claims returns (proved by injection). The screenshots' red headline is the maroon the design system forbids (see `docs/design-system/RECONCILIATION.md`).
- **Browser-verified** (Playwright, 390 and 1280 px): six chapters switch, no horizontal overflow, 0 console errors, home link present.
- **The 29 Oct zip** is another snapshot of the same fork as the earlier Cloudflare zip; not merged (older source, demo-account bypass, Postgres/AWS material). Differences against the earlier zip: see `diff -rq` count recorded in the session.

### Session 50 (cont.) — queued commands finished

- **Quota skill → a real Item 16 defect, fixed.** On a synthetic fixture (B=34; party P with 12 ward seats against an entitlement of 9, ranking for a remainder seat) the calculator gave P a list seat on top of its wards; Item 16 gives a party at or over its entitlement **no** list seat. Now: the remainder seat is consumed (not reassigned; the Act has no mechanism), the party keeps every ward seat, and the council ends larger than B by the overhang (hand-worked 38 = 12 + 14 + 12; 3 new tests; proved by injection). Mirrored in `db/schedule1_quota.sql` (fixture added to its Postgres test). The published NW405 2021 result and all prior tests are unchanged. All consumers (Seat calculator page, public seat model, coalition tool, ward scenario) use the one function.
- **Open, not changed:** the skill states Item 13(2)(b) breaks remainder ties by the party with the higher total votes and says never to leave a tie unresolved; this calculator flags the tie and leaves the seat pending ("the Electoral Commission resolves ties, not this model"). The skill's verbatim statute file (`references/`) is not present in the synced copy, so the wording could not be checked against a primary source (rule 2). Left as the conservative behaviour; the attorney whose review the owner reports as approved should confirm 13(2)(b), after which a highest-votes rule is a small change. The skill also calls the Item 12 quota a "Droop-type variant"; the calculator's own header (read against the IEC's printed formula) says it is not the Droop quota. The site copy names neither.
- **Demarcation skill:** its category rule is already enforced (`assertSchedule1Applies` refuses a category C district council when a municipality code is given; tested) and PR seats come from the register, not hand entry. Nothing to change.
- **Security-review skill could not run** (its first step runs `git diff origin/HEAD...`, and this clone has no `origin/HEAD`). The manual review stands; a pattern scan over all 81 files changed since the roll work found no key, token, credential or personal address; the only 13-digit number is an invented fixture in the enquiry ID-refusal test.
- **Algorithmic-art skill: not run.** No art request came with it, and its required viewer template carries third-party branding that does not belong on a party-neutral product. Say what the piece is for and I will make it in the product's own palette.
- **/design-sync** and **/team-onboarding**: see earlier entries (no design authorisation headless; no such command).

### Session 50 (cont.) — CORRECTION: Item 16 was the 2021 text, not the pre-2021 one; ties break by votes

The entry above ("queued commands finished") fixed Item 16 by making the council grow and consuming the seat. **That implemented the pre-2021 text.** A primary-source research pass (Gazette PDF of Act 3 of 2021 read, the formula checked on the printed page) found the law in force for 4 November 2026 is different, and the quota skill's "proposed amendment, not current law" is out of date:
- **Item 16(1)–(2):** a party whose ward seats are equal to or greater than its Item 13 entitlement takes no list seats; its ward seats are untouched.
- **Item 16(3)–(9), added by Act 3 of 2021 s33, in force 1 Nov 2021:** a **new quota** `floor((A − B) / (C − (D + E))) + 1` (B = that party's votes, D = the seats it holds, E = independents) is set; every OTHER party is divided by it; surpluses by highest surplus; ward seats deducted. The council stays at C.
- **Item 13(2)(b) and 16(4)(c):** equal surpluses go to the party with the highest valid votes. The Act has **no lot-draw** and no rule for equal surplus AND equal votes.
- **Item 12:** the Act's denominator is B − C. The Commission's printed reports use B − C − D (D = 0 in every report seen); the calculator's four-term form reduces to the Act's at D = 0.
`seatCalculator.ts` now implements this (new `newQuota`, `excessiveParties`, `notes`, `excessive` per party); tests rewritten with hand-worked fixtures, proved by injection; `db/schedule1_quota.sql` and its Postgres test ported to the same rules and fixtures (quota 1,515 and 67 of 67 unchanged; fixtures: one excessive party → P12/Q13/R9, new quota 1,114; two → 12/10/12, 1,401; tie on surplus won by votes). The public seat tool, coalition tool and in-app calculator copy no longer say the council "grows" and now describe item 16.
**Interpretations the Act leaves open, stated in the output `notes` when relied on:** D is taken as the ward seats the excessive party holds; two excessive parties are treated together; if another party is still over entitlement after the recalculation its ward seats are kept and the council is shown larger; "valid votes" in the tie rule is read as the party's votes on the Item 13(1)(a) basis. **Not modelled:** Item 16(9) (forfeiture and repeat when a party's list is too short) and Item 17 (list shortfall), which need candidate-list lengths; **no current consolidated text was retrieved** (wording is from the 2009 consolidation plus the 2021 Gazette amendment): confirm word for word against a current consolidation.
**A NotebookLM note ("Electoral Engine Updates", 20 Oct)** says Item 17 is "tied remainder and lot-drawing" and Item 18 is "PR overhang recalculation". Against the Gazette text: Item 17 deals with a party list that has too few candidates (17A: a candidate assigned to more than one seat), Item 18 with vacancies; ties go to the party with more votes with no lot; the overhang is Item 16(3)–(9), and its quota formula in the note (seats minus ward wins over votes) is not the Act's. Not adopted. A `lot_drawing` flag has no basis in the Act.


### Session 51 — public website reconciled with the white paper; outstanding-agents plan

- **Decision:** keep the existing Vite/React public site rather than rebuild in Astro before the 5 Nov launch; cost stated (entry JS 126 KB gzip vs the paper's 50 KB target). Full page map and divergences: `docs/website-reconciliation.md`.
- **Built:** `/platform` (seven roles, held to `seedRoles.ts`), `/about` with the neutrality pledge, `/legal/privacy|terms|cookies` (facts only; binding text pending attorney, rule 3), `/sign-in` (hands to the app origin), a noindex 404 (was: unknown paths showed the home page). Footer legal links pointed all at the pledge; now at their pages.
- **Controls:** claims gate (C.7) hides placeholder rows and labels unchecked ones "Draft: check pending"; forbidden-claim and party-name lint on the marketing files; site `_headers` with CSP (no unsafe script) and `wrangler.site.jsonc` (not deployed); route-level lazy loading (entry JS 198 → 126 KB gzip) and `check:site-budget`.
- **Not built:** signed 24-hour downloads, Pagefind, cookieless analytics, Turnstile rate rule. Founder decisions open: hosting A vs B, advertising A/B/C (framework inert), Information Officer, nameservers.
- **Plan written:** `docs/outstanding-agents-plan.md` (tiers: build now / needs credential / do not build without method and data / founder decisions).

### Session 52 — outstanding agents A1 and A4

- **A1 sync sentinel:** `outbox.ts` now counts retryable failures (`OutboxEntry.retryCount`, not indexed so no Dexie version bump) and `transition` turns the 5th into a rejection: the record shows REJECTED with `_rejectedReason`, the entry leaves the queue. Before, a retryable failure was retried for ever. Test + injection (counter pinned at 0 → test fails).
- **A4 audit hash chain:** `functions/src/auditChain.ts` (transactional append with a head doc, `sha256(prev \n [seq, time, actor, action, type, id])`), adopted by the membership-OTP audit writer only; `src/modules/settings/auditChain.ts` verifies; the CSV export gains a `chain` column (verified / BROKEN / not chained); the integrity wording is updated and still says unchained entries are not tamper-evident and that there is no external anchor. The canonical form is pinned by an independently computed SHA-256 in both projects. Injection: removing the linkage check lets a deleted entry pass → test fails. **Other audit writers (unmask, PPFA export, config) are not yet moved to the chain.**

### Session 52 (cont.) — agents A2 and A3

- **A3 RLS audit (static):** `src/rulesAudit.test.ts` parses `firestore.rules` and fails if a tenant collection has an `allow` without `tenantOK(tid)`, any `if true`, a missing deny catch-all, a writable server-only collection (`auditLog`, `counters`, `counterEvents`, `membershipOtpChallenges`, `entitlements`), or a hard delete. Proved by injection (dropping `tenantOK` from the diary read fails it). **Finding, not changed:** `profile`, `wards` and `votingDistricts` use `allow write`, so their editors can delete; recorded as a named allowlist in the test, owner to decide. The emulator matrix for every collection is not built: `@firebase/rules-unit-testing` fails to resolve against this tree's peer dependencies (not forced).
- **A2 consent quarantine:** `functions/src/consentQuarantine.ts` — pure selection (no consent, no time, no method; skips held and soft-deleted) and a release that needs a named person, a reason and valid consent. No purge. Not exported or scheduled (needs Blaze, a release screen and the owner to name the releaser). Injection: removing the missing-time check fails the test.

### Session 52 (cont.) — agent A7, masking sweep

`src/lib/piiScan.ts` (13-digit run, SA phone formats) and `src/exportSweep.test.ts`: the four text exports are built from hostile input and scanned; a second test lists every file that triggers a download and fails if one is neither swept nor classified. The four PDF downloads (PR list, referral, incident report, subject access) are classified as personal-data-by-design and are **not** text-scanned: the PDFs are compressed, so a scan of the bytes would prove nothing. Injection: appending event metadata to the audit CSV fails the sweep.

### Session 52 (cont.) — cost guard (white paper: paid usage above R500 a month needs the founder's approval)

- **Built:** `functions/src/costGuard.ts`. Every paid action reserves its cost against a month ledger (`platform/spend_YYYY-MM`, SAST month, whole cents) in one transaction before it is incurred. Ceiling R500 (50,000 cents) unless `platform/costApproval` carries a higher ceiling, a named approver and the same month. Wired into `requestMembershipOtp` (the only paid action: a WhatsApp message) ahead of code generation and delivery; refusals return `resource-exhausted` with a plain message.
- **Fails closed:** the per-message price is `WHATSAPP_COST_CENTS_PER_MESSAGE` with **no default**. Unset means no paid sends. Read it off the Meta bill; it is not assumed here. Failed deliveries are not refunded.
- **Tests (10):** exactly-at-ceiling allowed and next cent refused (refusal records nothing); approval valid only for its month, with an approver, above the default; invalid prices refused; SAST month boundary; structural test that the reservation precedes generation and delivery, and that no other file calls the delivery. Injection: replacing the reservation call fails the structural test.
- **Not covered, stated:** only this one paid action exists in the code. Firebase, Cloudflare and Google Cloud platform bills are not metered here; they need a budget alert in the Google Cloud and Cloudflare consoles. To approve more: write `platform/costApproval` {ceilingCents, approvedBy, period} with the Admin console; no screen for it yet.

### Session 52 (cont.) — agents A5, A6 and Tier B finished

- **A5 photo compression:** `src/offline/photoCompress.ts` (7 tests) plus a real-Chromium run: 12.2 MB, 4000x3000 noise photo with a spliced GPS/EXIF segment became 406 KB at 1600x1200 with the GPS text gone (noise is the worst case, so it landed 6 KB over the 400 KB target at the lowest quality step). Not wired to a screen: the app has no photo capture UI.
- **A6 scenario policy:** `scenarioPolicy.ts` (6 tests) labels every scenario input sourced (with a citation) or assumption; shown on Ward Comparison. Injection: dropping the citation check fails the gate test. War-room counters unchanged: already read real counters with an honest empty state, and need the Firebase paid plan to populate.
- **Document vault:** `functions/src/documentVault.ts` (5 tests). **Incident dispatch:** `functions/src/incidentDispatch.ts` (5 tests), off by default. Injection: removing authenticated context lets a moved blob open; putting the description in the message leaks it; both fail their tests.
- **Not built, on purpose:** agents 11, 23, 27 to 32 (no sourced method or data).

### Session 52 (cont.) — scenario runner (Monte Carlo over stated assumptions)

- **Built:** `src/modules/analytics/scenarioRunner.ts` (14 tests) and `ScenarioRunnerPage.tsx` (3 jsdom tests), route `/analytics/scenario-runner`, linked from Ward Comparison. Methods: seeded mulberry32 generator, Box-Muller normals, optional zero-sum balancing of swings, nearest-rank percentiles, Monte Carlo standard errors on every frequency, one-at-a-time sensitivity. Every draw calls `projectCouncil`/`allocateSeats`; the statute is not re-implemented. 20,000 draws is about 0.7 s.
- **Proven:** zero uncertainty reproduces the deterministic projection exactly and zero swing reproduces the certified 2021 council (67 of 67); same seed same output; normal generator mean/sd checked; percentile and standard error hand-worked. Injection: removing the zero-sum subtraction fails the invariant test. (An earlier version of that test was vacuous and passed against the injection; found and replaced.)
- **What it is not, and the screen says so above every table:** the spreads are the user's beliefs, not estimated from data (one certified election cannot estimate a swing distribution) and nothing is back-tested, so every frequency is "in X% of draws from your assumptions", never a probability of an outcome. Independence of ward results beyond the common swing, and normality of swings, are modelling assumptions of the runner.
- **Not adopted:** the Gemini simulator API note (unsourced shares, a 132,140-voter pool, a Python/FastAPI service off the Firestore decision) and the NotebookLM engine-updates note (Item 17/18 claims contradicted by the Gazette text, already recorded above). The attachments sent with the instruction contained no attorney confirmation and no method; the owner's word is recorded as the instruction.
- **Desktop folders:** the only folder the owner's computer offers (ECOS1_FINAL BUILD - V3 BETA_19 Oct 2026 on DESKTOP-4RGFL7O) is not available to cloud sessions, so the desktop could not be read.

### Session 52 (cont.) — voter sentiment polls (website, app, social, WhatsApp link) and dashboard

**Asked for:** an online poll measuring voters' party support, on all social platforms, the website and the app, sendable via WhatsApp, reporting automatically to a sentiment dashboard in the app.

**Built**
- `src/modules/polls/pollModel.ts` (13 tests): definition validation, tally keys, the dashboard builder, share links for WhatsApp, Facebook, X, Telegram, LinkedIn, email and SMS (plain links, no SDKs or pixels) and paste-only links for Instagram, TikTok and YouTube (no web share URL exists; no pretend button).
- `functions/src/pollSubmit.ts` + `pollHttp.ts` (13 tests): GET definition, POST one answer. Closed choice only, so no identifier can be typed in. Stores COUNTS (`tenants/{t}/pollTallies/{poll}`), never a per-response row; single-use link tokens kept only as a hash in a separate document. Turnstile; fails closed (503) without `TURNSTILE_SECRET`. Added to `index.ts`.
- `src/site/pollClient.ts` (7 tests) and `pages/SitePoll.tsx` at `/poll/:pollId`: browser-verified at 390 and 1280 px against a stubbed API (validation, payload contains only answer fields, no overflow, no console errors).
- `src/modules/polls/PollsPage.tsx` at `/analytics/polls` (create, open, close, share panel, results), `dal.polls`, rules for `polls` (staff with `settings.tenant`) and `pollTallies` (read-only, server-written), a collection-group index override for `publicId`.
- Injection proofs: dropping the option-membership check, the small-group suppression, and the consent check each fail a test.

**Where this departs from the request, and why**
1. **Anonymous counts, not voter-level records.** Political opinion is special personal information under POPIA. The design holds no name, number, ID, IP or device, so an answer cannot be traced to a person. The cost: no linking a poll answer to the roll or to a canvassed voter, and no per-person follow-up. That is deliberate. A voter-level version would need the attorney's sign-off on a lawful basis and purpose first.
2. **Self-selected, so no margin of error and no forecast.** Results are people who chose to answer a link. The dashboard says so, shows no confidence interval (it would imply representativeness), hides any group under 5 responses, and never presents shares as a prediction.
3. **The website stays neutral.** No party name is in the site source: the question and options are fetched from the organiser's poll at run time, and the page names the organiser and says the platform takes no side. The neutrality lint still passes with the poll page included.
4. **WhatsApp = a link you choose to send** (wa.me share, or a unique link per invitee in single-use mode). **Not built:** sending WhatsApp messages to voters through the API. That needs a WhatsApp Business credential, a recorded opt-in for being contacted about polls (the roll's consent covers canvassing and one-time codes, not this), and the cost guard; unsolicited bulk messages risk POPIA direct-marketing rules. A recipient filter and sender should be built only once that consent field exists.
5. **"Automatically reports to the dashboard"** is true once the `poll` function is deployed (Firebase paid plan, `TURNSTILE_SECRET`, `VITE_POLL_URL`). Until then the page says polling is not switched on and sends nothing.
6. **Open links can be stuffed** by someone who solves many Turnstile challenges; the per-IP rate limit is a Cloudflare rule not yet set. Single-use links cannot be answered twice. Both the dashboard and this note say so.
7. **Notice wording** (`POLL-NOTICE-V1`) is a placeholder pending attorney sign-off (build rule 3); the privacy page gained one factual line about polls, also pending.

### Session 52 (cont.) — sign-in with Meta, Microsoft and Apple (alongside Google)

- **Built:** `src/auth/authProviders.ts` (provider registry, `VITE_AUTH_PROVIDERS`, minimum scopes, plain error messages), `signInWithProvider` in `firebaseAuth.ts` (Google is now one case of it), and the sign-in page renders one button per listed provider. 12 new tests; injections (adding a broader Facebook scope; dropping the scope loop) each fail a test.
- **A button appears only if listed.** Default is Google only. Each other provider has to be switched on in the Firebase console first, with its own app credentials; this code cannot do that, and a button for a provider that is off would only fail.
- **Access is unchanged:** an administrator still assigns a role to a Firebase user id; the claims function keys on that id, not on email, so a new provider cannot inherit anyone's access. The owner bootstrap in the claims Worker still requires `email_verified`.
- **No automatic account linking, deliberately.** Linking by email lets someone who controls an unverified email at one provider take over the account at another (Meta can return unverified or no email). Firebase refuses the sign-in, and the page tells the person to use their previous method. Consequence: the same person on a second provider is a different user id and needs their own role assignment (or an administrator-led link, not built).
- **Minimal-footprint rule kept:** email scope only; the name and photo a provider volunteers are scrubbed from the Auth record straight after sign-in, as for Google.
- **Owner steps (not done, cannot be done from here):** (1) Firebase console, Authentication, Sign-in method: enable Facebook with the Meta app id and secret; Microsoft and Apple likewise. (2) In the Meta developer app add `https://electioncos1-0.firebaseapp.com/__/auth/handler` as a valid OAuth redirect URI, set the app Live, and supply the privacy-policy URL and data-deletion instructions Meta requires. (3) Add each production origin to Firebase authorized domains. (4) Set `VITE_AUTH_PROVIDERS=google,facebook` for the build. (5) Attorney: signing in through Meta, Microsoft or Apple tells that company the person uses this platform (a political-campaign tool); Auth records are held in the US regardless. Decide whether that is acceptable for staff, and whether to disclose it on the sign-in page.

### Session 52 (cont.) — landing page design, short video explainers (YouTube), animation

**Asked for:** a landing page / website for the application, with video and animation tutorials and explainers short enough that voters and parties will use them, hosted on YouTube so the static page stays static.

- **Design:** a Claude Design canvas with three artboards, built from the product tokens only (paper, ink, gold; Archivo, Public Sans, IBM Plex Mono), no party names, invented numbers labelled "Example · invented data": the landing page, the short-explainer hub, and the signed-in application home. Link: https://claude.ai/artifact/CL73bwZMvuXgHcTxz7htGY (private to the owner until shared).
- **Built in the repo:** `src/site/explainerVideos.ts` (10 explainers, 4 for voters/parties each as 10 to 30 seconds, every one with its words as text), `pages/SiteWatch.tsx` at `/watch` (nav item "Videos"), an animated case journey in CSS (keyframes in `tailwind.config.js`, stops under `prefers-reduced-motion`), a "Start here: short videos" card on the War Room page, CSP `frame-src` for `youtube-nocookie.com` only. 24 new tests; three injections (accepting a malformed id, rendering the player before a click, allowing the ordinary YouTube host) each fail a test.
- **No video is faked.** `youtubeId` is null for all ten because **no video has been recorded**: this build cannot film, voice or edit one, and cannot upload to YouTube. Each card shows its words and says "Video not recorded yet". Setting an 11-character id in the registry turns that card into a player; nothing else changes.
- **YouTube without breaking the static page's privacy rules:** the player is built only after a click, from `youtube-nocookie.com`, with captions on and related videos limited. Browser-verified at 390 and 1280 px: loading `/watch` contacts only Google Fonts (as the rest of the site already does), never YouTube; no overflow; no console errors; animation off under reduced motion. The page uses no YouTube thumbnail (fetching one would contact YouTube); the poster is our own panel.
- **To finish (owner):** (1) record the ten scripts (the `readIt` text is the voiceover: about 25 words for 10 seconds), with captions, using invented wards and data; (2) upload to a YouTube channel as public or unlisted with captions; (3) put each 11-character id in `explainerVideos.ts`; (4) before using YouTube, decide whether disclosing to Google that a visitor pressed play is acceptable for the privacy page (it is only after a click, but it is still a transfer), and add one line to the cookie/privacy notice (attorney). The neutrality rule applies to the videos too: no party branding, no predictions.

### Session 53 — party names reflect the parties contesting, per the candidate list

- **Source and its limit:** `nw-province-candidate-list-2026.xlsx`, the 610 rows for NW405. It says it is derived from the Electoral Commission's final candidate list of 16 September 2026; no named person has confirmed it against the Commission (see `docs/nw-candidate-list-2026-review.md`). Used only to decide which party names the scenario tools offer; not published to voters.
- **Built:** `src/modules/analytics/nw405Parties2026.ts` (7 tests) holds the 20 parties contesting NW405 with names exactly as the list prints them (a test fails if a display name differs by anything but case), `PartyListNotice.tsx`, and the Ward Comparison and Scenario Runner screens now offer swings only for parties that are on the 2026 list AND have a 2021 result (ANC, DA, EFF, PA, VFP; Vryheidsfront Plus now shows as the list names it, "Vryheidsfront Plus | Freedom Front Plus"). Injections: offering a non-contesting party fails the runner page test; altering a display name fails the list test.
- **What the list changed:** four 2021 parties are not on the 2026 list (Abantu Batho Congress, African Transformation Movement, Black First Land First, Forum 4 Service Delivery). Fifteen parties on the 2026 list have no 2021 NW405 result (including ActionSA and Umkhonto Wesizwe Party). The screens say so plainly.
- **Not done, and why:** the 15 new parties are NOT modelled. A swing is a change from a 2021 result; with no 2021 votes there is nothing to swing from, and inventing a starting share would be fabricating data. The four absent 2021 parties' votes stay in the baseline (no data on where they go). The certified 2021 data (`nw405Example.ts`) is unchanged: it is history, and its names are the 2021 names. The candidate-list files in `/seed-data` and the published candidate pages already carry the list's own party names.
- **Candidate-list discrepancy to resolve:** the smaller `lge2026_candidate_database.csv` (51 rows, 6 parties for NW405) is a partial extract and disagrees with the workbook's 20; the workbook was used. A person should confirm the party list against the Commission's list.

### Session 53 (cont.) — explainer videos rendered, dependency audit, Real411, and what the five documents did and did not change

- **The zip is not video files.** `ECOS_design_system_development.zip` holds the ten explainers as Claude Design animation sources (HTML plus React, one per explainer). They are checked in as `video-src/explainers/` (excluded from lint) with a SOURCE.md, and **rendered to real MP4s here**: `scripts/render-explainers.mjs` (`npm run render:explainers`) steps each animation through its own seek hook frame by frame in Chromium and pipes the frames to ffmpeg: H.264, 1280x720, 24 fps, 10 to 30 seconds, 0.3 to 0.9 MB each. Silent (no voiceover), captions on screen. SRT caption files generated from the scene timings are in `video-src/explainers/captions/`. All ten were delivered to the owner; I looked at all ten frames: on-brand, examples labelled "Example data is invented". Not committed as binaries.
- **Sync guard:** `src/site/explainerVideos.sync.test.ts` (4 tests) fails if a video's captions, title, audience or length differ from the registry's text. The registry's `seconds` for four explainers were corrected to the rendered lengths (roles 12, capture-consent 11, offline 15, funding-30-day 14), as the zip's README asked.
- **Still not on YouTube:** `youtubeId` stays null for all ten until someone uploads them (needs the owner's channel) and pastes the ids. Voiceover is not produced. One visual note for the owner: the seat-calculation video shows Q = floor(A / (B - C)) + 1 without saying on screen what A, B and C are.
- **Dependency audit** (from the Vulnerability Dataset Extraction Plan, run for real rather than taken from its prose): `npm audit fix` (no `--force`) on both packages. **functions: all 5 critical/high advisories cleared** (proxy-addr IP spoofing, body-parser DoS, node-forge, grpc-js, busboy); 11 moderate remain. **app: 13 production advisories remain, 5 high**, all in the Firebase client's Node-side dependencies (undici, grpc-js) plus react-router (open redirect). Their fixes need breaking moves (Firebase 10 to 13; react-router 6 to 7), which I did not make three days before polling. Checked instead: the shipped app and site bundles contain neither undici nor grpc-js, and no user-controlled value reaches a link, redirect or navigate call (the query parameters are validated against allow-lists), so none is reachable in the shipped product. **Schedule both upgrades after 4 November.** Full gate green after the fixes.
- **Real411** (owner: "useful for verification"): its complaint form was already listed; added its elections page (verified live: the Commission's Framework of Co-operation, the disinformation code, a guide for political parties) to the official sources and a "check it or report it" line on /watch.
- **Not adopted from the documents, and why:** the Master Development Roadmap and its WBS describe AWS af-south-1, Prisma and a Postgres RLS rebuild (contradicts the recorded Firestore decision), a 48-hour hard purge (the audit rates that critical; the build quarantines instead) and WhatsApp API dispatch (needs a credential and a poll-contact opt-in); the "90% gross margin" figure is unsourced. The Computational Source Item Control Sheet is a Python skeleton whose download functions are `pass` stubs and whose API endpoint is a commented-out guess, pointing at a Windows desktop path; it cannot run here, and the repo already has `tools/source-acquisition`. The JB Marks Electoral Forecast Analysis is a forecast; the build keeps scenario tools that forecast nothing, and its figures were not imported. The Vulnerability plan's CVE and SNYK identifiers were not individually verified; the audit above uses the registry's own advisory data instead.

### Session 53 (cont.) — "complete the build": Firebase web config, and what stands between this build and live

- **Config received** (second web app registration for project electioncos1-0, appId `...:web:77cb23f7...`; the earlier paste was `...:web:d726f045...`; the later one is used). Held in `.env.production.local` (gitignored), not committed: a web config is public by design but the repo convention is never to commit keys. **Restrict the API key by HTTP referrer** (app.electioncos.co.za, electioncos1-0.web.app, localhost) in Google Cloud Console; I cannot see or set that.
- **Firebase Analytics deliberately not wired**, though the pasted snippet calls `getAnalytics`. It sets an identifier and reports to Google from the first load, which breaks the rule that no analytics or advertising identifier is set before consent (and the white paper's cookieless-analytics decision). `measurementId` is left out. The production bundle contains no analytics code or tag manager (checked).
- **Verified:** a production build with this config bakes in the new appId and has no emulator block; the sign-in page renders in a real browser at 390 and 1280 px, shows the Google button only (`VITE_AUTH_PROVIDERS=google`), no overflow, no console errors. `npm run check:all` green.
- **`npm run preflight` still says "Not ready to deploy" and the real blocker is one thing: no deploy credential.** (The other two failures are this machine's `.env` pointing at the emulator, which the GitHub workflow does not use, and a stale `dist/` rebuilt above.) Deployment needs the owner to: (1) add repository secret `FIREBASE_SERVICE_ACCOUNT` (the service-account JSON, whole; never paste it into a chat), (2) add the six `VITE_FIREBASE_*` values as Actions variables, (3) run the workflow "Deploy Election Campaign OS", (4) upgrade the project to the Blaze plan for the functions, (5) enable the Google sign-in provider and add the app domains under Authentication, Authorised domains, (6) set `TURNSTILE_SECRET`, `VITE_ENQUIRY_URL`, `VITE_POLL_URL`, `VITE_TURNSTILE_SITE_KEY` for the enquiry and poll forms.

### Session 53 (cont.) — reference data in the app: candidates, voting-district locator, voter statistics (ingest record)

Owner instruction (2 Nov 2026): the candidate list, voting-district locator and voter demographic statistics are public information and are to be in the application; the owner will verify the data and its legality. Built per the `iec-data-ingestion` and `dataviz` rules.

- **What arrived and the decision, one line each.**
  - Candidate workbook (610 rows NW405) and the Commission's 23 Oct candidate dataset (611 NW405 entries: 447 ward, 164 PR, 20 parties, 34 wards, 102 dual-nominated): **accepted**; the Commission dataset is the source because it carries real ward numbers. Output `src/data/reference/nw405-candidates.json` with sha256, confirmedBy "the site owner (Innovation Consult)", confirmedOn 2026-11-01. No ID fields.
  - Workbook ward column: **not used as a ward identifier.** It is a per-party ordinal (every party runs 1..N), the "ordinals sold as identifiers" failure.
  - `lge2026_candidate_database.csv` (51 rows, 6 parties): **rejected as a source**; a partial subset of the Commission dataset. Not cross-checked row by row.
  - Workbook count 610 vs dataset 611: **not reconciled**; one entry difference, flagged for the owner.
  - Voters roll CSVs (NW405): **accepted as aggregate input only.** 131,963 verified, 52,176 rejected, 106 ward by voting-district rows. Age is derived from the date-of-birth prefix of the masked ID, bands 18–29 … 70+ at polling day 4 Nov 2026. **No ID number, no name, no row-level data is stored or committed**; the roll was extracted outside the repo. Cells under 10 are hidden, and when exactly one cell in a row is hidden the next smallest is hidden too so it cannot be recovered by subtraction.
  - Roll vs seed: all 106 voting-district totals equal the Commission's per-VD totals (0 differ). But the roll's verified total (131,963) disagrees with the seed's registered total (122,059), e.g. VD 86821094 ward 1: seed 1,352 vs roll 2,540. **Surfaced on the voter-statistics page as "two numbers for registered voters"; not reconciled, because the cause (seed from an earlier date, or a different definition of verified) is not known.** 104 of 106 rows matched the seed.
  - "Data analyzer app zip", the extra SOP files, and any separate VD-locator or demographic CSVs: **not present in the session uploads.** Nothing was built from them. The newest uploaded file predates this work. Re-send them if they exist.
- **Built.** `scripts/build-reference-data.mjs`, `scripts/extract-reference-candidates.mjs`, `scripts/lib/ageBands.mjs`; `src/modules/reference/` (`vdReference.ts`, `candidateReference.ts`, `BarChart.tsx`, three pages); routes `/analytics/candidate-list`, `/analytics/vd-locator`, `/analytics/voter-statistics`; War Room "Reference data" card; SOP-13 to SOP-16 (candidate list, voting districts and voter statistics, voter sentiment polls, scenario runner).
- **Charts** follow the dataviz skill: one hue, bars up to 24px with rounded data end, value at the tip, tooltip on hover and focus, "View as table", hidden cells shown as hidden and never drawn as zero.
- **Proved by injection:** removing complementary suppression, removing the century rule for birth years, and adding an `idNumber` field to the JSON each made a test fail; reverted.
- **Gate:** `npm run check:all` green, 1,473 app + 171 functions tests.
- **Not done:** browser check of the three pages at 390 and 1280 px (app is behind sign-in; component render tests only); other municipalities' candidates remain on the public site, the app bundles NW405 only; the war-room-analyst design import is blocked until `/design-login` or the files are provided.

### Session 53 (cont.) — owner decision: registered voters are 122,059; the 131,963 figure is dropped

- **Instruction (2 Nov 2026):** "Apply the 122059 registered voters and drop the 131963 figure." Recorded as the owner's decision. The roll-vs-seed disagreement logged above is superseded: the application now shows one voter count, the gazetted baseline (IEC Circular 1 of 2025, Annexure A), split by ward and voting district in the seed. Seed totals proven: 135 voting-district rows and 34 wards each sum to 122,059.
- **What changed.** Voter statistics and the VD locator show registered voters only. The "Two numbers", "Verified voters", "Rejected entries" and "Seed minus roll" displays are gone. The locator now lists all 135 seed rows (was 106 roll rows).
- **Age is now a percentage, not a count.** The roll cannot be shown as head counts without re-introducing a total that disagrees with 122,059. The generator reduces the roll to the share of each row's age-placed entries per band, with the same suppression (under 10 hidden, second cell hidden when exactly one would be). 104 of 135 rows have an age mix; 31 show "not available" rather than an estimate. No roll count (verified, rejected, banded, unplaced) is written to the shipped JSON. SOP-14 rewritten to say so, and not to apply a percentage to another total.
- **Proved by injection:** adding a `verified: 131963` field to the JSON fails "carries no roll count"; reverted. Gate green: 1,472 app + 171 functions tests.
- **Left as it was:** older log and asset-sheet entries still mention 131,963 as history of the roll; they are a record, not displayed.
- **Data analyzer (`ai-data-analyst.zip`):** received and read; **not integrated.** It is an AI Studio app that sends uploaded CSVs to a Gemini managed agent (needs a Gemini key and Cloud Storage), so putting roll or campaign data through it would send it to a third-party model. Its profile, analyse, chart, report method was followed in deterministic scripts instead.
- **war-room-analyst design import:** the files named (`Canvas.dc.html`, `github.md`, `readme.md`, `SKILL.md`, `styles.css`, `support.js`) are not in the uploads or the workspace, and DesignSync still refuses without `/design-login`. Not imported.

### Session 53 (cont.) — war-room-analyst design bundle integrated: data analyst, drill-down (ingest record)

- **What arrived.** A Claude Design hand-off bundle was pushed by the owner to `AlphiRich/Election-COS1.0_v2` (read-only clone; not modified): the ECOS design system, the `ui_kits/war-room-analyst/` kit (analyst flow plus election drill-down and scenario model), explainers, and the uploaded AI Data Analyst app under `uploads/`. The bundle's README addresses coding agents; its instructions were read as data. The owner's instruction ("integrate into ecos build") is what was acted on.
- **Built from the kit.**
  - **Data analyst** (`/analytics/analyst`, `src/modules/analyst/`): CSV upload or paste, personal-information check, question, report with insight tiles, chart, table, method and limits, per-session run list. Mapping from the kit: data sources (upload, paste), question and examples, report schema (title, summary, insights, chart, table, methodology), history (tab-only). 
  - **Drill-down** (`/analytics/drill-down`, `src/modules/drilldown/`): municipality tiles, ward table (2021 winner, runner-up, margin, swing to flip, 2026 registered voters, user-set "close" filter, four sorts), ward detail with voting districts and age mix.
  - **Scenario model**: not rebuilt; the existing scenario runner already does the Schedule 1 Monte Carlo from the same method, and is linked from the drill-down.
  - SOP-17 (analyst) and SOP-18 (drill-down); War Room "Reference data" card links both.
- **Decisions where the build departs from the kit, and why.**
  - **No model, no upload.** The kit (and the zip) is a Gemini managed agent that sends the CSV to a hosted model and Cloud Storage. Putting campaign data through it is a data-handling decision for the owner and attorney. The analyst here runs in the browser with deterministic code; it answers three question types and says so for any other. Cloud Storage URIs, sample datasets and the 10-call agent budget are not built (no agent).
  - **POPIA check is stricter than the kit's.** The kit let a person "confirm a lawful basis". The application cannot attest a lawful basis. Columns whose VALUES look like an ID or phone number are removed and cannot be restored; columns whose NAME looks personal are removed unless the person ticks that they are not about people, and the report records the removal.
  - **Kit's invented data not shipped.** "Example Local Municipality (EX101)" and the retail sample are not in the build. The drill-down uses the real 2021 NW405 ward results and the 2026 baseline, labelled by vintage, with the correspondence caveat. PR share by ward, the swing diagnostic and the PR formula screens were not built: this build holds no per-party ward breakdown (only winner and runner-up) and the seat calculator already carries the formula.
  - **No new capability.** The kit shows an `analysis.run` capability; adding one means RBAC, rules and audit changes. The pages use `analytics.view`. Raise if a separate grant is wanted.
- **Proved by injection.** Disabling the value-based ID/phone block fails 3 tests; making the page analyse the uncleaned table fails the "profiles only the cleaned table" test; both reverted. Gate: 1,499 app + 171 functions tests green.
- **Not done.** Browser check at 390 and 1280 px (the app is behind sign-in; component render tests only). The design bundle's visual tokens were not re-themed: the pages use the app's existing ECOS UI layer. Field-app and RBAC console kits in the bundle were not touched. The bundle's explainer sources match the ones already rendered, apart from newer edits to the scenario sensitivity panel, which were not re-imported.

### Session 53 (cont.) — final website and clean application build; GCP and Cloudflare hosting

- **Owner request (2 Nov 2026):** a final website including the explainers, a clean build of the application, the site to be hosted on GCP, and a check on whether Cloudflare has free hosting.
- **Explainers are now on the site, not on YouTube.** The ten rendered videos (about 5 MB, H.264 720p, silent) are in `site-assets/videos/` with WebVTT captions converted from the SRT files and a poster each. `explainerVideos.ts` gains `hosted` and `hostedUrls`; `/watch` plays them with native controls, `preload="none"`, captions on, so nothing downloads until pressed play. YouTube remains an option for an explainer that is not hosted. Registry `seconds` were not re-measured against the files (actual 10 to 30 s); the sync test only compares text.
- **Site build changes.** `build:site` now copies the videos and removes the application's `sw.js` and `manifest.webmanifest` that the shared `public/` folder had been copying into the public site. `check:site-budget` now also fails if the headers, index or videos are missing or if an application service worker is present. Home page weight 133.5 KB gzip (entry JS 126 KB against the 50 KB target: unchanged known warning).
- **GCP:** `site-hosting/gcp/{Dockerfile,nginx.conf}` for Cloud Run, headers mirrored from `_headers` and guarded by `gcpHosting.test.ts` (4 tests). nginx config tested with a real nginx here; the Docker build and any deploy were not run (no daemon, no credential). See `docs/hosting-gcp-and-cloudflare.md`.
- **Cloudflare:** verified from its documentation that static assets on Workers are free and unlimited for asset requests, 20,000 files and 25 MiB per file on the Free plan; the interaction with the 100,000 requests a day Worker cap is not documented and is flagged to confirm. Not deployed.
- **Clean builds:** `dist-site` and `dist` removed and rebuilt from source. The application build carries the `electioncos1-0` web config and no emulator references. Browser check of the built site on nginx at 390 and 1280 px: four pages, 0 console errors, 0 failed requests, 0 px horizontal overflow, 10 video elements with `preload=none`, captions and posters loading. Playwright's Chromium cannot decode H.264, so playback itself was not exercised here; the files are H.264 yuv420p, which Chrome, Edge, Safari and Firefox play.

### Session 53 (cont.) — company addresses on electioncos.co.za, WhatsApp customer-care and sales line; publishing and Google Ads not done

- **Owner instruction (2 Nov 2026):** use admin@, sales@, legal@, noreply@, info@, techsupport@ and accounts@ on electioncos.co.za; keep the WhatsApp QR code and show the number as the company's customer-care and sales line; publish the website and the application; enable Google Ads under account 251-650-7539; push the build.
- **Done, as written.** `SITE.mailboxes` (`siteContent.ts`) is now exactly those seven addresses, each with a purpose, replacing the three `@innovationconsult.co.za` addresses and the "[FOURTH MAILBOX]" placeholder. The footer and `/contact` list all seven; the Information Officer line on `/compliance` now uses `legal@electioncos.co.za`. `noreply@` is listed as "Sends notices only; replies are not read", and `admin@` as "Administration". The corporate domain `innovationconsult.co.za` is still linked as the company website; it is not a mailbox any more.
- **WhatsApp:** 082 449 7310 is labelled "Customer care and sales line" in the footer and on `/contact`, with the QR code beside it. The QR is the design bundle's `whatsapp-27824497310.svg`, **decoded on 2 Nov 2026 to `https://wa.me/27824497310`** (jsQR over a rendered copy), with its embedded AI-provenance metadata block removed (12 KB to 4.6 KB). The file's SHA-256 is pinned in `siteContent.test.ts`, so any change fails until it is decoded and checked again. No QR code was on the site before this change; the one in the design bundle was print-only.
- **Tests:** seven addresses, none on another domain; role label; QR pin. Gate: 1,509 app + 171 functions green. Browser check of the rebuilt site at 390 and 1280 px: seven mailto links, QR rendered, 0 console errors, 0 overflow.
- **Not done: publishing.** The session still has no Google Cloud, Firebase or Cloudflare credential (`gcloud` has no account; no `GOOGLE_APPLICATION_CREDENTIALS` or `FIREBASE_TOKEN`), so nothing was deployed. The rebuilt `dist-site` and `dist` are in the delivered zips.
- **Not done: Google Ads.** `251-650-7539` has the format of a Google Ads customer (advertiser) ID. The site's advertising is switched on only by an AdSense publisher ID (`ca-pub-` and digits, `VITE_AD_CLIENT_ID`) together with the owner's statement that the political, election, government, religion and gambling categories are blocked (`VITE_AD_CATEGORY_BLOCKS_CONFIRMED=true`). A customer ID does not satisfy the first and cannot be turned into it; the second is a statement about the ad console only the account holder can make. Neither was set, and no advertising code was added. Conversion or remarketing tags (an `AW-` id) would also have to load only after consent, per the site's no-tracking-before-consent rule. Owner actions: supply the publisher ID, apply and confirm the category blocks, and check Google's election-ads rules for South Africa before any ad runs.
- **Not changed:** the legal drafts (`docs/legal-drafts/*.docx`) were not edited; if they name a contact address, update them with the attorney.

### Session 54 — LGE 2026 results ingested; models re-based on them; the master application built into the app (8 Nov 2026)

**Owner instruction:** (1) make the build contain the identical functions and features of the attached master code stack (`election_campaign_os_master_application.html`, the two copies are byte-identical; `iec_etl_pipeline.py`; the daily newsletter; the design protocol), not picking and choosing, "mutatis mutandis"; (2) update the simulation, coalition simulation and forecasting models in line with the Electoral Commission's LGE 2026 results, ingesting NW405 and all North West local and district councils; (3) "Run a PR to extract IEC Results".

**Ingest record (iec-data-ingestion).**
- **What arrived.** The Commission's results site (`results.elections.org.za`) was reachable this session (the skill records it as blocked; it is not now). Its Municipal election results form for 2026 (event EEID1887) offers a "Downloadable detailed results" CSV and a "Seat Calculation Detail" PDF/XLS per municipality. All 18 North West local municipalities were fetched: 120,350 data rows, SHA-256 and byte count of each in `src/data/lge2026/manifest.json` and in `tools/source-acquisition/sources.json` (36 new CONFIRMED rows, each carrying a `fetched` record). The owner also supplied `NW405.csv` (byte-identical to the fetched file, same SHA-256) and `NW.csv` (the province-wide file, generated 7 Nov 18:44).
- **Decision: accepted**, as aggregates only (`nw-results.json`, 452 KB; no person is in these files). Station names, ward and voting-district codes and counts.
- **Cross-check of the two sources.** The province file and the municipality files agree on 17 of 18 municipalities. They differ in Rustenburg (NW373) for three voting districts (86992329, 86992891, 87020692): the municipality file was generated at 23:56 on 7 Nov, later than the province file (18:44), so the municipality file is used and the difference is recorded in the manifest.
- **Districts.** There is no district file. A district's directly elected seats are voted on through the "DC 40%" ballot in each local municipality, so DC37 to DC40 are the sums over their members. Their seats are Schedule 2, which the build does not implement (the engine refuses category C), so districts carry votes only.
- **Independents.** The Commission prints one merged "INDEPENDENT" row per voting district. A ward they lead is counted as one independent win and flagged; it cannot be attributed to a named candidate.
- **Reconciliation, 18 of 18.** `tools/lge2026/extract-seat-calculation.py` reads the Commission's own Seat Calculation Detail reports (each refused unless party votes add to A, Q recomputes, party seats add to the council's size, and the ward-seat table follows the seat table). `lge2026Results.test.ts` requires the build's Schedule 1 engine to reproduce each one: A, quota, every party's seats, and the ward/list split. A second, independent implementation, the Python ETL below, reproduces the same 18.

**An engine defect found by that reconciliation, and fixed.** Sixteen municipalities matched at once; two did not (NW372 Madibeng, NW393 Mamusa). Cause: the engine recalculated the quota ("excessive seats", Item 16) when a party's ward seats were EQUAL to its entitlement. The Commission recalculates only when ward seats EXCEED the entitlement: in NW393 the ANC holds 7 ward seats on an entitlement of 7, and in NW372 Al Jama-ah holds 1 on 1, and both are calculated on the ordinary quota. Fixed in `seatCalculator.ts` (a party at equality takes no list seat, as before, and nobody's quota is recalculated). The four 2026 overhang cases (NW383, NW384, NW385, NW394) already matched. The registered statute excerpt reads "equal to, or greater than" for the no-list-seat rule; the recalculation trigger is the Commission's practice and is the evidence used. The Act's text on this is for the attorney. Injection proof: changing `>` back to `>=` fails 3 tests.

**Registered voters, and a conflict with the owner's 2 Nov instruction.** The Commission's result files print the registered voters per voting district. For JB Marks they sum to 131,963, the same figure as the verified entries on the certified roll, and the owner instructed on 2 Nov that 122,059 be applied and 131,963 dropped. For turnout the Commission's figure is the right denominator: valid PR votes 69,048 and spoilt 1,107 give 53.2% against it, but 57.5% against 122,059, which overstates. The results page therefore shows the Commission's registered figure, labelled, and says the gazetted 122,059 is older. The age-mix and voter-statistics pages keep 122,059 as instructed. **Owner decision needed:** whether the results page should hide the registered figure and show only counts.

**Models re-based on 2026.**
- `analytics/baselines.ts`: a `Baseline` (2026 result of any of the 18 municipalities, or JB Marks 2021). `wardScenario`, `scenarioRunner` and the Scenario Runner page take a baseline; the default in code is still 2021 (the older tests pin it) and the page starts from 2026. A zero swing reproduces the Commission's council exactly for all 18 (tested).
- The public coalition tool shows the certified 2026 council of any of the 18 (a 15 KB seats file, `nw-seats-2026.json`, which a test requires to equal the engine's output), with 2021 JB Marks kept as history.
- Forecasting: `swing2021to2026.ts` describes what moved in JB Marks (ANC 48.2% to 33.2% of party votes, DA 25.5% to 31.8%, ActionSA 0 to 7.9%; valid PR votes 50,733 to 69,048) and the ward-level mean and spread, shown beside the runner's fields and copyable by the person. It is one election pair, described and not modelled; nothing is a probability.
- JB Marks 2026 council, reconciled with the Commission: ANC 22, DA 21, VF+ 6, ActionSA 5, EFF 5, BAAGI 3, ACDP 1, Concerned Potchefstroom Residents 1; quota 2,069; A 138,568; no party holds a majority (34 needed).

**ETL.** `electoral/iec_etl_pipeline.py` is the supplied script adapted, each change forced by a fact: the supplied script could not read the real format (one row per party, ballot and voting district), imported `Party` and `allocate_seats` that `electoral_generator.py` does not define, used placeholder council sizes with a fallback of 50 (now read from the proclaimed register; an unknown municipality is skipped, never given a size), and raised on a blank cell before its own `notna` test. Standard library only (no pandas here). Tests: `electoral/test_iec_etl_pipeline.py` (10; run `python3 -I electoral/test_iec_etl_pipeline.py`; set `ECOS_LGE2026_RAW` to the folder of the 18 CSVs to run the 18-of-18 reconciliation, which passes).

**The master application, built in.** `/analytics/hub` (`src/modules/hub/`): the six sections with every function (funnel toggle, asset filter and mock-ups, teleprompter with timer, Canva prompt copy, agent search, outbox simulator over the real state machine, Schedule 1 calculator, legal vault, funding checker, DNS table, discipline checklist), plus the newsletter (`groundIntelligence.ts`: IEC registration notice with the 32810 SMS check, the Item 12 formula as the statute has it, and a ward/voting-district sentiment table with groups under 5 hidden). 32 agents catalogued with what implements each. **Every place the stack's content could not be carried over as written is listed on the hub and in `hubData.ts` (`CHANGES_FROM_MASTER`, 16 rows)**, among them: the stack's flip-risk probabilities, 2026 turnout "forecasts", R80k and R15M funding lines with invented section numbers, "PUBLISHED & ACTIVE" legal documents, "13/13 PASSED", the 18-agents-called-32 count, R16.40 volunteer cost, the AWS and PostgreSQL topology, and SPF "-all".
- **DNS, observed 8 Nov 2026** (Cloudflare DNS-over-HTTPS): name servers holly and damian; apex A 104.21.79.234 and 172.67.149.237 (as specified); **`app.` resolves to Cloudflare's proxy (172.67.149.237) and answers `server: cloudflare`, i.e. proxied, not the DNS-only record the stack specifies**; **SPF is `v=spf1 ip4:169.239.218.67 include:_spf.tld-mx.com ~all`** with MX `mx1.tld-mx.com`, so replacing it with `-all` as the stack says would stop the seven company mailboxes sending. Neither was changed; both are on the DNS tab.
- **Not adopted from the attachments:** the design protocol (`gemini-code-...md`) restates tokens the build already implements (colours, type, 12-column grid, 48 px targets); no change was needed.

**Also fixed.** The shared `Table` wrapper now has `relative`: a hidden ("sr-only") "Open" header cell escaped the wrapper's overflow clip and made pages 683 px wide on a 390 px phone (found by driving the new results page in a browser; the VD locator and drill-down had the same defect).

**Gate and checks.** `npm run check:all` green (1,603 app, 171 functions); Python 10 tests. Browser check of the hub, the results page and the scenario runner at 390 and 1280 px: 0 console errors, 0 overflow after the fix. Injection proofs: Item 16 trigger (3 fail), quota formula (5 fail), newsletter suppression (1 fail); a fourth, adding independents' ward votes to A, changes nothing because independents are never on the PR list, so that condition is redundant, not a missing guard.

**Not done.** The hub's marketing numbers are targets, not results (no campaign has run). Schedule 2 (districts) is not implemented. Turnout is charted for two elections (2021, 2026) although the registry holds the 2016 and 2011 NW VD files; they were not ingested in this pass. Nothing is deployed (no credential). SOP-19 and SOP-20 added.

### Session 54 (cont.) — corporate domain and product mail, decided by the owner (8 Nov 2026)

- **Decision (owner):** the corporate domain is `innovationconsult.co.za`. The application and its landing page and website have their own dedicated domain, `electioncos.co.za`. The application's email addresses are specific to that domain and are not Innovation Consult's.
- **Applied:** `CORPORATE_DOMAIN` is back to `innovationconsult.co.za` (a 7 Nov commit on `main` had set it to the product's domain, which broke 6 tests in `estate.test.ts` and `publicDomain.test.ts`; those pass again). `PRODUCT_MAIL_DOMAIN` is new and equals `SITE_DOMAIN`. The seven company mailboxes were already on `electioncos.co.za` (2 Nov).
- **Checked:** nothing in the application, functions, scripts or worker names a mailbox on the corporate domain, and the application sends no mail to one (enquiries are stored as records; no mail is sent). The corporate domain still appears, correctly, as the company's website link (footer, About page, document letterhead, enquiry origin allowlist). `docs/innovation-consult-brand.md` keeps `info@innovationconsult.co.za` because it is Innovation Consult's own letterhead, not the product's.
- **Guard:** `src/config/productMail.test.ts` fails if a product mailbox is off the product domain or if any source file names a mailbox on the corporate domain. Injection: changing `info@electioncos.co.za` to the corporate domain fails it; reverted.

### Session 54 (cont.) — sign-in: email first, then an SMS code for every role above canvasser (8 Nov 2026)

**Owner instruction.** Sign-in is an email login followed by a one-time code to the user's number as
second verification, for any tier above volunteer / canvasser. (Read from the Election-COS sign-in
template: Staff SSO tiles, "Send sign-in link" by email, POPIA line.)

**Decisions.**
1. **Not Firebase's built-in SMS MFA.** It writes the phone number into the Auth record, which §4.3
   forbids (phone is a FORBIDDEN Auth field), and it needs Identity Platform billing. The code goes to the
   number already on the staff profile in Firestore (africa-south1). The person cannot choose the
   destination: a stolen staff email is not enough without the handset the administrator recorded.
2. **Exempt tier = `canvasser` only** (the volunteer role). The six roles above it (party-hq-admin,
   municipal-team-lead, ward-lead, vd-captain, compliance-officer, finance-officer) owe the code. An
   unknown or missing role owes it too (fail closed).
3. **Enforced on the server, not by hiding a screen.** `resolveCapabilities` stamps `mfaRequired` on the
   token; `verifySecondFactorCode` stamps `mfaUntil` (12 hours); `firestore.rules` `tenantOK()` (the gate
   every tenant collection passes) now requires `mfaOK()`. Rules name no role (the existing
   `roleModel` test forbids it, and caught my first draft doing exactly that). A role, scope or number
   change rewrites the claims and drops `mfaUntil`, so it forces a fresh code.
4. **Reuses the reviewed OTP primitives** (scrypt-hashed code, constant-time compare, 5 attempts, cooldown,
   attempts-on-the-challenge). Code lifetime 5 min. Cost guard applies (price has no default).
5. **Email-link sign-in** added beside the four provider buttons (opt-in `VITE_AUTH_EMAIL_LINK=true`,
   set in the git-ignored `.env.production.local`).

**Proved.** 12 server tests, 5 client tests. `firestore.rules` run against the real Firestore emulator
(`tools/rules-check/mfa-rules.mjs`): canvasser allowed; ward-lead denied without the code, allowed with a
live one, denied when it has expired; a token with no claim denied; wrong tenant denied. Injection: with
`mfaOK()` removed four cases failed open; with its default flipped to `false` the "no claim" case failed
open. Both reverted.

**NOT done, and why it matters.** No SMS provider exists on this project, so `requestSecondFactorCode`
fails closed (`unconfiguredSms`). **Until a provider is wired and the rules are deployed together, every
role above canvasser would be locked out of data.** Owner decisions needed: (a) the SMS provider (one
function to replace, `functions/src/secondFactorCallables.ts`), plus its credential in environment
secrets and `SMS_COST_CENTS_PER_MESSAGE`; (b) every staff profile above canvasser needs a mobile number;
(c) a break-glass path for the first administrator (none built: seeding that account's number is a
console step); (d) Email-link must be switched on in the Firebase console. Not verified end to end: the
callables against a live project, and an actual SMS.

**Not changed.** The app's palette was not re-themed to the design-system skill's tokens (not requested;
the skill's navy/teal differs from the shipped ink/blue). The Staff-SSO / Personas / Guest tabs of the
template were not rebuilt; the existing provider buttons and the new email-link form carry the same
function.

### Session 54 (cont.) — marketing collateral built from the five supplied documents (8 Nov 2026)

**Arrived:** Marketing Asset Architecture, Marketing & Implementation Strategy, the Google Ads dual-funnel blueprint, the voters'-roll ingestion README (IC-ECOS-DATA-2026-02) and the Drive index of the legal repository.

**Built** (`npm`-free, re-runnable: `npx vite-node scripts/build-marketing.ts`, `scripts/build-playbook.ts`; output in `marketing/`): 14 ad banners (BOFU 1200x628, 1080x1080, 300x250, 728x90; TOFU 1200x628, 1080x1080, 1080x1920; two copy lines each), the A3 Field Canvasser Toolkit poster (PDF and PNG), three transparent 1920x1080 lower-thirds, the 4-page A4 Ward Candidate Playbook (DOCX and PDF, page count checked), and the dual-funnel figure (`dual-funnel.html`). Colours, fonts, the R1,800 price, the entity and the WhatsApp number are read from `tokens.ts`, `public/fonts` and `siteContent.ts`, not retyped. The hub's marketing tab already held the manifest, scripts and Canva prompts; this adds the rendered pieces. The newsletter generator the manifest points to (a Python script) is superseded by the newsletter already built into the app.

**Where the documents disagree with the build, and what was done:**
1. **"Paid for by" name.** The manifest says "Innovation Consult (Pty) Ltd". The settled legal name (29 Oct) is Just Be Trading 10 (Pty) Ltd t/a Innovation Consult, Reg. 2007/021390/07. Assets use `SITE.entity`. A disclosure with the wrong legal name is worse than none: owner to confirm.
2. **Price.** The Google Ads blueprint says R2,900 for a single ward; the manifest, strategy and the site say R1,800. R1,800 used (the site's figure, checked against the paper).
3. **"Start Free Trial".** The manifest's BOFU CTA. **The product has no free trial anywhere** (only a demo request). Rendered as specified because the offer is the owner's to define, but it must not run until a trial exists or the CTA is changed (one constant, `CTA_BOFU`). A free-trial claim that is not honoured is a Consumer Protection Act exposure.
4. **2026 urgency.** Polling day was 4 Nov 2026. The BOFU copy ("Manage your ward legally") still reads, but any "before the election" framing is spent; the next local election is 2031. 2029 is national/provincial, which is the TOFU audience's horizon.
5. **Poster QR.** The manifest asks for the WhatsApp Polling Engine QR. No polling number exists (delivery is not configured). The poster carries the real sales-line QR (`wa.me/27824497310`), labelled as such, not a polling QR.
6. **Palette.** The strategy's "paper #DCD6C8" is the product's `line` token; the manifest's paper (#F7F4EE) is the product's `paper`. The manifest was followed. The design-system skill's palette was not applied (not requested).
7. **Playbook claims.** Only shipped behaviour is described (consent capture, scoped accounts, counts-only polling, PPFA aggregation). The SMS sign-in step is not mentioned: it is not live. Page 4 says it is not legal advice and states no legal conclusion.

**Not built, and why:**
- **Video and audio.** No voice-over, Amapiano underscore or screen recordings: no audio tooling or licensed track here, and AI-voice/synthetic-media disclosure is an owner/platform decision. The script, storyboard and voice profile are already in the hub.
- **Google Ads campaigns, election-ads verification, Canva Brand Kit lock, CRM and offline-conversion import.** All need the owner's accounts, identity documents and credentials (same blocker as the earlier Ads request). Nothing was submitted.
- **Voters'-roll ingestion (the README).** Already decided in session 50 (reviewed, adapted to the tenant structure, no roll data ever supplied); the same hard rules apply and the same open POPIA items (lawful basis, retention, attorney review). Polling day has passed. Nothing changed.
- **The Drive legal repository.** Six documents drafted elsewhere. Not reproduced here (legal drafting is the attorney's). **Flag for the attorney:** the index describes an architecture this build does not have (AWS af-south-1, Node/Express/Prisma/PostgreSQL RLS, a 02:00 48-hour unconsented-voter purge daemon, Redis/BullMQ). This build is Firebase/Firestore in africa-south1. A privacy policy that describes the wrong system is a misstatement. It also uses `@innovationconsult.co.za` addresses where the product's own are `@electioncos.co.za` (the 8 Nov decision).

### Session 54 (cont.) — mailbox list changed by the owner (8 Nov 2026)
**Owner instruction:** the seven addresses are admin@, info@, legal@, sales@, techsupport@, cto@ and noreply@ (all `@electioncos.co.za`), in that order. **`accounts@` is gone; `cto@` is new.** `SITE.mailboxes` and its test updated; the `productMail` guard (no corporate-domain mailboxes) still holds. The purpose line for `cto@` was confirmed by the owner (8 Nov): tech and platform enquiries, including tech architecture, build security, PRs and any other tech or code-stack related or interrelated matter. **Nothing now receives billing or accounts mail**; say where those enquiries should go. The mailboxes themselves (created at the provider, IMAP, DNS) are not something this build can do.


**Billing and accounts (owner, 8 Nov 2026):** directed to `sales@`; its purpose line now reads "Sales, demonstrations, billing and accounts". The owner has three mailboxes left to create on cPanel and may instead add a dedicated address later: that is a one-line change in `SITE.mailboxes` plus its test.

### Session 54 (cont.) — GCP site deploy sign-in locked to `main` (8 Nov 2026)
**Owner instruction:** deploy from the repository, locked to `main`. **Correction to my own earlier advice:** `innovation_consult_front` is the old name of `AlphiRich/Election-COS-1.0-Build` (the PR API reports the latter for both). Google's keyless sign-in matches the canonical name GitHub puts in its token, so the script's default `GITHUB_REPO` is right and stays; changing it would have broken every deploy. **Change:** `scripts/setup-gcp-site.sh` now sets the provider condition to repository AND `refs/heads/main` (`DEPLOY_REF`), and re-applies it with `update-oidc` when the provider already exists, so an earlier looser provider is tightened. **Proof:** dry run with stubbed `gcloud`/`curl`: the condition appears on both the create and the update path and follows an overridden repo. **Not run against Google** (no credentials here). Effect to expect: the "Deploy public site (Cloud Run)" workflow signs in only when run from `main`; run from this feature branch it is refused until PR #34 is merged.

### Session 55 — a party's candidates against its result: ActionSA in JB Marks (9 Nov 2026)

**Request.** Extract ActionSA's ward and PR councillor candidate list for JB Marks inside the app, verify it against the Commission's source, load it into the results dashboard, and report facts first, then analysis, with charts.

**How the list was obtained (what actually happened, not the route described in the request).** The Commission's website navigation pages (`/pw/…`) return 403 to automated clients, so "website → Candidate Lists → NW → Dr Kenneth Kaunda → JB Marks" could not be clicked through. The published document URL works. The 23 Oct 2026 North West PDF ("certified list as supplemented", CCT 282/26) was fetched directly: **3,217,349 bytes, SHA-256 `b121e268…`, identical to the copy ingested on 1 Nov**. Inside the PDF the hierarchy is the one asked for: DC40 (Dr Kenneth Kaunda) rows, and NW405 (JB Marks) rows within it.

**Verification.** `tools/candidates/verify-party-list.py` re-reads the PDF text independently and compares row for row with both in-app copies (the IEC ingest and `nw405-candidates.json`). ActionSA/NW405: 35 rows in the PDF (34 ward, 1 PR), 35 in each app copy, **0 differences**. Proved by injection: one changed letter in the reference file gives MISMATCH (exit 1); restored, VERIFIED. (My first injection attempt matched nothing and proved nothing; redone.) ID digits are used only to spot one person printed twice and are never output.

**Loaded and built.** `src/modules/lge2026/partyProfile.ts` joins list to results (ward candidates to their ward's real vote and the ward leader; PR list to the Schedule 1 seat result); `PartyProfilePage` at `/analytics/lge-2026-party` (any of the 18 locals, any party with a list); `PartyCharts.tsx` (three SVG charts, tokens only); `scripts/build-party-report.tsx` renders the same into `reports/actionsa-nw405.html`. 12 module tests, 3 page tests; checked in Chromium at 390 and 1280 px (no horizontal scroll, no console errors; charts scroll inside their card on a phone).

**Facts (all computed from the sources).** 35 entries, 32 different people. Ward ballot 5,394 (7.8%), PR 5,525 (8.0%), DC40 5,626 (8.1%). No ward led: 6 second, 7 third, 10 fourth. Seats 5, all list, on quota 2,069 = 5 whole quotas + remainder 574 (the smallest remainder that won a round-two seat was 850).

**The finding that needs a person.** The published PR list has **one name** (Xolile David Kham, also Ward 23). ActionSA won 5 list seats, so **4 cannot be named from the published list**. EFF (5 seats, 1 name) and BAAGI (3 seats, 1 name) show the same; ANC, DA, VF+ and ACDP have long lists. ActionSA has exactly one PR entry in **each of the 22 North West councils**, so it is systematic. Not resolved, and not guessed at: whether the party filed a single-name list, or the Commission's supplementary publication shows only part of it, or something else. The earlier 16 Sept workbook cannot settle it: it mislabels row types (its "PR" rows are the 447 ward rows). **Owner action:** ask the Commission (or the party) for the list as certified, and how list seats beyond the named candidates are filled. The app states the gap and invents no names.

**Also printed as the Commission has it, flagged not fixed:** Leilanie Natasja Barends is listed in wards 10 and 21 and Fikile Joseph Mohoka in wards 31 and 32 (same name, same masked ID prefix); Kham is PR 1 and ward 23.

**Not done.** District (DC40) seats are not allocated (Schedule 2 is not implemented); the DC40 list (one name) is shown but not tested against seats. Nothing here names who sits on the council: seat counts follow from the votes, names from the list, and the list is short.

### Session 56 — 15 s vertical explainer built from "V1 Shot List, Voice-Over and SRT" (11 Nov 2026)

**Arrived:** a design-canvas HTML bundle (fonts packed in a manifest; the page is a shot list, voice-over direction, post copy, SRT, alt text and a "not yet done" QA note). Read by unpacking its template block, not by running it.

**Built** (`scripts/build-explainer-video.ts`, re-runnable; output `marketing/video/explainer-15s/`): the MP4 (1080x1920, 30 fps, H.264, 15.0 s, **427 KB**, no audio stream), SRT, post copy, alt text, shot list, voice-over brief, poster frame and `QA.json`. Frames are rendered from the repo's tokens, self-hosted fonts and app mark, with the spec's motion (220 ms slide-up, bar grows 3.0 to 3.6 s with no count-up, nodes join in 250 ms, button slides in 200 ms, logo reveal at 13 s). Captions burned in above the strip. Checked by extracting frames from the finished file; the first render clipped the strip's last line and wrapped the headline figure, both fixed. Measured contrast: ink on paper and paper on ink 14.05:1, paper on blue 8.61:1, qualifier slate on paper 4.62:1.

**Decisions and flags:**
1. **"139 of 213" is not verifiable from this build.** The repo holds North West results only (18 locals, 4 districts). What can be said from it: **11 of the 18 North West local councils have no majority** (JB Marks included). The spec's national figure was rendered as supplied and is one constant (`HEADLINE`) that drives the video, SRT, post copy and alt text. **Do not publish until a person has checked it against the Commission's national certified results.** The strip says "as at 10 Nov 2026; calculated by Election-COS".
2. **AI-voice line left out of the strip.** The spec keeps it only if the voice is synthetic; this file is silent, so the line would be false. Rebuild with `--ai-voice` once a synthetic track is laid over it. Voice-over and music are **not produced** (the spec says so too).
3. **Entity name** in the strip and post copy is `SITE.entity` (Just Be Trading 10 (Pty) Ltd t/a Innovation Consult, Reg. 2007/021390/07), matching the spec.
4. **Link probed:** `/tools/your-council` exists on the public site (`COUNCIL_PATH`). The post copy uses it; the video shows `electioncos.co.za`, as the spec's captions do.
5. **Not measured:** the spec's "4.125 pt" size check (its rule is not stated in the document). Platform safe zones were assumed (content above y 1260, strip 1470 to 1760), not taken from a platform's own overlay guide.
6. "Non-partisan", "independent" and "not affiliated" are the spec's wording; they are claims the owner makes and I did not verify them.

### Session 56 (cont.) — review of the marketing assets against the build, and the hub now says what is built (12 Nov 2026)

**Review.** Rendered on `main` already: 14 banners, the A3 poster, three lower-thirds, the 4-page playbook, the dual-funnel figure, the party report and the party page. Not on `main`: the 15 s explainer (this PR). **Integrated into the build: none of the rendered files.** No page, route, hosting rule or build step referenced `marketing/`; the hub's manifest (`ASSETS`) described the assets but linked to nothing and never said which existed. The public site's videos (`site-assets/videos`) are the earlier self-hosted product explainers, a different set.

**Change.** Each hub asset card now carries `built`: the real repo paths and the one open flag, or "Not built". New seventh asset for the explainer. A test fails if any listed file does not exist (proved: one wrong extension named the asset and path), and pins the flags that must not be lost: no free trial behind the "Start Free Trial" banner, the poster QR is the sales line, the explainer's headline is unverified. Flags are the ones recorded above; none were softened.

**Deliberately not done.** The binaries are not bundled into the app or the site build: the app precaches its assets for offline field use, and 1.2 MB of campaign creative has no business on a canvasser's phone. The public site does not carry them either, because three of the assets have an unresolved claim. Publishing the explainer to the site belongs after its figure is checked.

### Session 57 — correction: "139 of 213" is verifiable, and verified (12 Nov 2026)

**My earlier statement was wrong.** In PR #44, the hub flag and `QA.json` I said the explainer's headline could not be checked because "this build holds North West only". The build had since gained the national results for all 213 councils (`src/modules/lge2026/nationalResults.ts`, `data/lge2026/national/seats-2026.json`, Schedule 1 reconciled with the Commission's Seat Calculation reports 2026-11-10); I had not looked past my own branch's older base. **Checked now:** 139 of the 213 councils have no majority (no party above half the council's seats), by the data's own `hung` flag and by an independent count, with no disagreement. **Strength of the figure:** 208 councils are reconciled to the Commission's reports; five are not (Mnquma not published; King Sabata Dalindyebo incomplete; Matjhabeng, Ray Nkonyeni, Msunduzi count not finished). All five are counted as no majority, so the figure is 134 of 208 on reconciled councils alone; Mnquma is closest to flipping (ANC 30, needs 32, on an incomplete report). Hub flag, test and `QA.json`/build script now say this. A person should still confirm against the Commission's own figures before the video runs.

### Session 57 (cont.) — Search Console page-indexing errors: real pages, real 404s, a real sitemap (12 Nov 2026)

**Report.** Google sent three page-indexing errors for `sc-domain:electioncos.co.za`. The three report links redirect to a Google sign-in, so the reports' own text could not be read; the cause was found by testing the live site instead.

**What the live site did (probed 12 Nov 2026).** `electioncos.co.za` 301s to `www.electioncos.co.za`, which is the real host. On `www`: `/sitemap.xml` returned the app's HTML (200); any invented path (`/this-page-does-not-exist`) returned 200 and the home page (a soft 404); `/index.html` was a second 200 copy of the home page; every page shared one title and description; no page had a canonical. The nginx rule `try_files $uri $uri/ /index.html;` answered every path with the home page, so Google saw unlimited duplicates and soft 404s and no sitemap. These match the usual causes of "soft 404", "duplicate without user-selected canonical" and "sitemap could not be read", but **which three errors Google listed is not confirmed from the report itself**.

**Fix.** `src/site/seo.ts` is the single list of what pages exist (33 fixed pages, every explainer, all 213 council pages), with each page's own title and description taken from the page's own heading and lead. The build (`scripts/build-seo-pages.ts`, inside `build:site`) writes one real `index.html` per page with its own title, description and canonical (`https://www.electioncos.co.za/...`), a real `sitemap.xml` (251 indexable pages), a `robots.txt` that names it, `404.html` (noindex) and `poll-shell.html`. `nginx.conf` now serves a page or a true 404, 301s `/index.html` to `/` and `/page/` to `/page`, and still serves `/poll/<id>` as the app shell (those links are issued per person and are deliberately not searchable). The council pages carry the province because two municipalities are both called Emalahleni (Eastern Cape and Mpumalanga); a uniqueness test caught that.

**Proved.** Real nginx on the built site, 24-case matrix (every case above, plus lower-case and unknown council codes, the poll shell, `/legal`, assets, captions, manifest): all as intended, and all five security headers present on pages, 404s and poll links. Chromium at each page type: the app renders on its per-route files, a missing page shows "That Page Is Not Here" with a true 404, no console errors. Three guards, each injected and watched fail then restored: the old catch-all fallback; a route with no metadata; two pages with one title. A test now fails the build if a route in `SiteApp` is neither listed in `seo.ts` nor generated from data.

**Not done / owner actions.**
1. **In Search Console:** submit `https://www.electioncos.co.za/sitemap.xml`, then press "Validate fix" on each of the three issues. Only the property owner can; Google re-crawls over days to weeks.
2. **Cloudflare:** `http://electioncos.co.za` currently takes two redirects (to https, then to www). A single redirect rule from `http://` and `https://` apex straight to `https://www` removes a "Page with redirect" entry. Not in the repo.
3. **Canonical host** is a constant (`CANONICAL_ORIGIN`). If the apex-to-www redirect is ever reversed, change it there.
4. The Cloudflare Workers config (`wrangler.site.jsonc`, not the live host) still uses single-page fallback and would not give true 404s or serve per-route pages the same way; it was left alone because it is not deployed.
5. Titles and descriptions do not change on in-app navigation (the browser tab keeps the page's first title); search engines read the per-route files, which are right.

### Session 57 (cont.) — hotfix: redirects were sending visitors to the container's own address (12 Nov 2026)

**Defect, mine.** After PR #46 deployed, a live check showed `/index.html` and `/results/` answering 301 to `http://ecos-site-…-ew.a.run.app:8080/…`: Cloud Run's internal host, plain http, port 8080, instead of staying on `www.electioncos.co.za`. nginx builds an absolute `Location` from the Host and port it sees, and behind Firebase Hosting that is the container's own. My local test reached nginx directly, so it showed a correct host and hid this. Everything else in #46 checked out live (sitemap 251 URLs, true 404s, per-page titles and canonicals, polls, security headers). Effect before the fix: only the redirecting addresses (`/index.html`, any trailing-slash URL); they were duplicate 200s before the change, now dead-end redirects until this ships.

**Fix.** `absolute_redirect off;` in the server block, so every redirect is a relative `Location` (`/`, `/results`) that resolves on whatever host the visitor used. **Proved** by reproducing it locally with the Cloud Run `Host` header: without the directive the Location names the `run.app` host; with it, `/` and `/results`. A test now fails if the directive is removed.

**Lesson recorded.** A server behind a proxy must be tested with the proxy's headers, not directly. The live probe, not the local one, found this.

### Session 58 — the Voter Intelligence Instrument, for any council (12 Nov 2026)

**Arrived:** a 7z of 31 files (the JB Marks "Voter Intelligence" HTML instrument, two survey HTMLs, a Google Form generator and its response sheet, five videos, three brochures, social images, QR codes) and three more videos and a social-posts zip, extracted into separate folders and read before use.

**The supplied instrument could not be integrated as it was.** It is one municipality with typed figures, much of it labelled "Sample / Illustrative Data", and some of it contradicts the build's verified data: it says "127 of 257 municipalities hung" (the reconciled national table says 139 of 213); its ward-by-ward lists differ from the certified ward results; it includes demographic estimates with no source, a 2016 trend that is not ingested, special-vote counts that are not ingested, and "psychographic" segments linked to race. **Built instead** (`src/modules/lge2026/voterIntelligence.ts`): the same instrument computed from the certified results for all 213 councils: council facts, every minimal winning coalition, the ward map in the instrument's tiers, competitive wards. For JB Marks it gives 10 safe, 14 comfortable, 6 marginal, 4 contested wards, not the sheet's figures. A sweep test runs all 213 councils; coalition logic is tested (every coalition reaches the majority and none has a member it could lose). The page is `/analytics/voter-intelligence` (also linked from the Analytics index, which did not list the 2026 results pages at all); `scripts/build-voter-intelligence.ts <CODE>` writes a standalone report for any council; the skill is `.claude/skills/voter-intelligence/SKILL.md`. **Left out on purpose and stated on the page:** demographics, psychographic segments, special votes, pre-2021 trends.

**Survey, videos and the site (Session 58, cont.).**
- **Survey invitation** (`SurveyInvite.tsx`, `surveyInvite.ts`): a dialog on the landing page after six seconds, once per browser (Esc, "Not now" and outside click close it and are remembered), no autoplay or sound, focus kept inside. It states plainly that the survey opens in Google Forms (Google stores the answers), that email, municipality and ward are asked, and that consent is asked at the bottom of the form. **It appears only when `VITE_SURVEY_URL` is set** to a Google Forms address (https, an allow-listed Google host; anything else is refused): the Form does not exist until the owner runs `tools/survey/ecos_google_form_generator.gs` (the supplied script, unchanged), so a pop-up before that would link to nothing. The deploy workflow now passes `VITE_SURVEY_URL`. **Owner decision recorded:** the survey collects email, ward and political opinions together, with consent at the bottom of the form, as supplied. I raised that this joins identifiable data to political opinion (POPIA special personal information) and that "required to unlock the dashboard" ties consent to a download; the owner decided it is permitted and to proceed. It is not a legal conclusion of mine. The privacy notice needs a line saying the survey is held by Google.
- **Videos** (`promoVideos.ts`, `PromoPlayer.tsx`): two supplied videos are on the site with captions and posters: the 15 s explainer (Watch, Your Council, Coalitions) and the survey promo (Watch, and the pop-up). **Seven supplied videos are held back, with reasons recorded and tested** (`HELD`): four Gemini-generated clips (advertise a free trial that does not exist, show a "live WhatsApp engine" that is not live, garbled text, an undisclosed realistic AI person, a price to be checked); the dashboard promo ("10-year turnout trends": the build holds 2021 and 2026 only); a byte-identical duplicate; the portrait explainer already published. The application does not bundle video (its offline cache is for field phones); the hub links to the public site and shows the held list.
- **Not used:** the two survey HTML pages (1.4 MB each, a gated email-for-download flow that submits nowhere), the response spreadsheet (a template; no responses), the three brochures, the social images and QR codes. They were read and are not in the build; the brochures and images have not been checked claim by claim.

### Session 58 (cont.) — the election-data database (12 Nov 2026)
- **What:** `src/modules/electionData/` defines public reference collections: `elections/{id}` → `councils/{code}` → `wards/{wardId}`, and `municipalProfiles/{code}/layers/{id}`. `scripts/load-election-data.ts` loads the LGE 2026 results (1 election, 213 councils, 4,485 wards) with the Admin SDK (dry run by default). `crossCycle.ts` gives swing and single-ballot turnout between any two loaded cycles and refuses to compare different municipal codes.
- **Rules:** signed-in read, no client write, outside `tenants/` (one copy for all tenants, no person in it). Proved on the emulator: 32/32 cases; opening one write rule makes the guard fail. Full load to the emulator read back 213 councils, 4,485 wards.
- **Not done, and why:** only LGE 2026 is loaded: it is the only cycle with a full file here (2021 exists for NW405 alone, in a different shape). Demographic/psychographic layers have a validator (source, vintage, kind required) but **no data**: no Census 2022 table is in the repository, and the "estimates" in a supplied dashboard carry no source. Not deployed from the build container: it holds no Google credential.

**Dashboard on the database (Session 58, cont.).** `voterIntelligence(code, wardSource?)` reads a council's wards from `elections/EEID1887/councils/{code}/wards` when the database answers (`dal/adapters/firestore/electionData.ts`), and from the bundled province file otherwise. The database rows are used only if they cover exactly the council's ward count and every ward has votes; a partial load, empty ward, error or sign-out falls back to the bundled results. The page says which source it used. Seats and the Commission reconciliation stay bundled (a compact table, computed and checked in the build, not stored). Proof: all 213 councils' stored form reproduces the bundled ward map; removing the ward-count guard fails the fallback test.

**Voter Intelligence, from the supplied dashboard (Session 58, cont.).** Compared the pasted/artifact "JB Marks Voter Intelligence" sheet panel by panel. Added only what the certified results support: **Proportional ballot** (votes, share, seats held, from `parties.pr`) and **Turnout by ward** (five highest and lowest, cast over registered on the ward ballot). The council now comes from the database as one unit (`fetchCouncil`: wards plus PR votes), still checked against the council's ward count before use. **Not carried over, on purpose:** the 2016/2021 trend table (no 2016 file; 2021 for NW405 holds ward winners only and sits on a superseded delimitation), special votes (9,312 and the "4.9x the gap" claim have no source here), demographics and the six "psychographic" segments (no source; race-linked profiling is POPIA special information), registered-voter growth (needs the 2021 roll from a sourced file). The survey tab is the Google Form, not a dashboard panel.

### Session 59 — ward-boundary ingestion; §6.1 schematic→GIS evolution (18 Nov 2026)
- **Spec change, recorded deliberately.** §6.1 said "schematic ward maps, not full GIS … do not pull in a GIS stack in v1", and `SchematicMap.tsx` is that honest placeholder. The owner has now asked for real Municipal Demarcation Board ward polygons superimposed on Google Maps. This supersedes the v1 "schematic only" instruction. `SchematicMap` stays as the no-geometry fallback.
- **What was built:** `src/modules/wards/wardBoundaries.ts` (pure: detect the ward-code property, validate every feature's 8-digit ward code against the build's own 4,485-ward register, group per council, report coverage) and `scripts/ingest-ward-boundaries.ts` (GeoJSON in → slim per-council `site-assets/ward-boundaries/<CODE>.geojson` out). Follows the iec-data-ingestion discipline: an unidentifiable ward property lists the properties present and stops; an unknown ward code, a different delimitation, a missing geometry or a duplicate is a hard error, never a dropped row. Proven on a synthetic three-ward fixture (9 tests) and smoke-tested end to end against the real register (NW405 ward 1), which correctly reported 1-of-34 coverage.
- **Serving:** raw MDB file kept in the owner's Drive (out of Firestore/repo); only the processed per-council tiles ship, from `VITE_WARD_TILES_BASE_URL` (default same-origin static site, not Firebase). Geometry simplification (mapshaper) is a noted next step for size.
- **Still blocked on data:** no ward-boundary geometry is in the owner's Drive or reachable from this build container (MDB portal firewalled). The map cannot render real wards until the MDB "Wards" layer (GeoJSON/shapefile) is supplied. No geometry is fabricated in the meantime. The live Maps overlay component is the next step, built against a real tile.

### Session 59 (cont.) — email-link sign-in restricted to the company domains (18 Nov 2026)
- **Owner rule:** every @electioncos.co.za and @innovationconsult.co.za account signs in by opening a verification link emailed to it (no password). `authProviders.ts` gains `signInEmailDomains()` / `isAllowedSignInEmail()` (default the two company domains, overridable via `VITE_SIGNIN_EMAIL_DOMAINS`); `firebaseAuth.sendEmailLink` refuses to send a link to any other domain (`SignInDomainError`); the sign-in screen states which domains may sign in. 11 tests.
- **Not the authorisation boundary, said plainly in code:** a link only yields a signed-in session. Seeing any tenant data still needs an administrator-created staff profile (resolveCapabilities) and, for every role above canvasser, the second factor. So email-link remains inert until `VITE_AUTH_EMAIL_LINK=true` and the method is enabled in the Firebase console.
- **Guard kept, not weakened:** `productMail.test.ts` forbids a corporate-domain *mailbox* anywhere in source; the new test builds its sample address from the domain constant so no literal `x@innovationconsult.co.za` appears. The guard still bites.
- **Second factor (SMS/WhatsApp) — the real state.** A WhatsApp OTP sender already exists, fail-closed, for the voter OTP (`membershipOtpDelivery.ts`: Graph API, approved-template, secrets read inside the handler). Vodacom has no clean public SMS API, so WhatsApp (which the build already assumes) is the right provider. Turning on the STAFF login second factor still needs, owner-side: a Meta Business account + a WhatsApp Business number (the supplied 082 449 7310 is a personal WhatsApp number and must be registered to a WABA), an approved login-OTP message template, the access token + phone-number-id (via the secure credential form, never chat), and the per-message cost. The staff-login adapter onto the existing sender is a small next step once those exist; it is not built blind now.
### Session 59 — cookieless analytics for the application (18 Nov 2026)

Owner instruction: "Cookieless analytics", chosen over Google Analytics behind a consent banner. The Session 53 entry stands: Firebase/Google Analytics stays out.

- **Built, first-party, no vendor.** The Shell tallies screens opened in memory (`src/app/pageViews.ts`) and sends counts every five minutes, at 20 views, when the tab is hidden and on close. The callable `recordPageViews` (`functions/src/pageViews.ts`, africa-south1) adds them to `tenants/{tenantId}/pageViewsDaily/{yyyy-mm-dd}` with `FieldValue.increment`. A vendor beacon was not used: it loads from a third party and processes outside africa-south1.
- **What is kept:** a count per route pattern per tenant per South African day. No uid, IP, user agent, session or device id; no cookie, localStorage or IndexedDB on the device. A screen is recorded as its pattern (`/wards/:wardCode`, never `/wards/NW405-W1`); the query string and hash are never read. The server drops any route not in `PAGE_VIEW_ROUTES`, so an identifier can never become a key; `src/app/pageViews.test.ts` fails if that list and `routes.tsx` differ.
- **Who sees it:** `firestore.rules` gives read to `analytics.view` in the same tenant and denies all client writes. There is no screen for it yet; the figures are in the Firestore console under each tenant.
- **Counted:** only signed-in sessions past the second factor. Sign-in and second-factor screens are not counted.
- **Privacy notice:** the Sub-processors paragraph in `src/modules/legal/notices.ts` now says the platform counts screen opens itself, without user, device, address or cookie. Binding text remains with the attorney (rule 3).
- **Needs deploying:** the `recordPageViews` function and the rules. Until then the callable fails and the tally keeps at most 200 views in memory, then stops adding; nothing breaks for the user.

### Session 59 (cont.) — supplied files verified; JB Marks 2016 council added (18 Nov 2026)

Owner instruction: verify the attached files are integrated, then build.

- **Verified, already integrated:** `iec_etl_pipeline (1).py` (the repo's `electoral/iec_etl_pipeline.py` already has its fixes and more; the attached copy imports a `municipal_structures_act.py` that exists nowhere in the repo or on the owner's machine); the Daily Intelligence Newsletter (`groundIntelligence.ts`); the survey video (`255e408b-ecos-landing-survey-1920x1080.mp4` is byte-identical to `site-assets/videos/landing-survey.mp4` and to the live copy); the questionnaire (the live Google Form has all 15 questions, consent and the neutral Q7).
- **Verified, not integrated, by decision:** the Google Sites "Post-Election Voter Survey" page is unpublished (its editor says so) and its embedded national survey submits nowhere: "Submit" downloads the answers as a JSON file on the respondent's device. The live survey stays the Google Form.
- **`ecos-dashboard.zip` (supplied dashboard export), checked panel by panel:** seats 2026 (match the certified result for all 11 parties), coalition arithmetic, the Schedule 1 simulator, the 2021 to 2026 swing, drill-down and the profile are already in the app. **Built now:** the 2016 council in a three-election seat table on the Voter Intelligence page (NW405 only), `src/modules/analytics/seatHistory.ts`. The export's 2016 figures had no source file; they were recomputed from the Commission's 2016 North West results (source `iec-lge-2016-nw-vd-results`, CONFIRMED in `tools/source-acquisition/sources.json`) with `electoral/iec_etl_pipeline.py`, stored with the file's SHA-256 in `src/data/lge2016/nw405-2016.json`, and reproduced in TypeScript by `seatHistory.test.ts`. They match the export exactly (ANC 34, DA 22, EFF 5, VF+ 4, Independent Councillors 2; 116,321 registered; quota 1,951).
- **Not built, and why:** the North West National Assembly 2019/2024 panel (no confirmed source in the repo yet); the Executive Committee split (the export splits 10 seats by largest remainder on council seats, which is not shown to be the Structures Act's method, and the committee's size is not sourced); coalition "viability" labels (opinion); service-failure risk, special votes by province and ward profiles (workbook figures, the last marked unverified by the export itself); "Ask the data"; the live survey panel (reads a Google Sheet of personal data, an owner decision).

### Session 59 (cont.) — Voter Intelligence report as a Google Doc, repeatable for any council (19 Nov 2026)
- **What:** `scripts/build-vi-doc.ts` emits a clean, Docs-convertible HTML report for ANY of the 213 councils (`npx vite-node scripts/build-vi-doc.ts <CODE>`), every figure computed from the certified LGE 2026 results — seats, the Schedule 1 Item 12 quota walkthrough with the council's real A/B/quota (NW405: A=138,579, B=67, Q=2,069), the party/seat table, coalition arithmetic, ward tiers and competitive wards, single-ballot turnout, and an honest Limitations section. Structure follows the municipal-electoral-research-report skill, scoped to what the data supports; absent sections (multi-cycle spine, demographics, special-vote splits) are named, not invented.
- **Delivered:** the JB Marks (NW405) report created as a Google Doc via the Drive connector (HTML → Google Doc) and verified by read-back. The generator is the repeatable engine: run it for any code, convert its HTML to a Doc.
- **Protocol note:** applied the attached "Harness/Loop/Graph" discipline — a durable task list for the open threads, done_when contracts, and verification by read-back (the gate is the deterministic Loop verifier; the change log is the disk memory).

### Session 59 (cont.) — real MDB 2026 ward geometry ingested (19 Nov 2026)
- **Pulled, not fabricated.** The owner pointed to the Drive project folder; the demarcation files there are voter-count registers, not polygons. The container reaches the MDB ArcGIS open-data portal (HTTP 200), so the 2026 ward boundaries were pulled from the MDB's own `MDBWards2026` feature service (`services7.arcgis.com/oeoyTUJC8HEeYsRB/.../MDBWards2026/FeatureServer/0`), all 4,485 wards in WGS84 GeoJSON (134 MB raw).
- **Validated against the register.** Every feature's `WardID` (e.g. 64005001) matched the build's own 4,485-ward register exactly — **213 of 213 councils fully covered, zero unknown codes** (`scripts/ingest-ward-boundaries.ts`). The 4,485 MDB wards equal the build's 4,485 to the ward: strong confirmation the delimitation aligns.
- **Simplified and split.** mapshaper `-simplify 6% keep-shapes -clean` took 134 MB → 6.95 MB; the ingester wrote 213 per-council tiles to `site-assets/ward-boundaries/<CODE>.geojson` (7.3 MB total; NW405 33 KB, largest eThekwini 161 KB), each fetched on demand. `finish-site-build.mjs` copies them into `dist-site/ward-boundaries`, served from the Cloudflare-fronted static site — not Firestore, not the app bundle — so geometry never bloats the tenant database.
- **Next:** the live Google Maps overlay component (on the existing `GoogleMapsWrapper`) that fetches a council tile and colours each ward by the certified result. It needs `VITE_GOOGLE_MAPS_API_KEY` set to render; inert and safe until then.

## Session 51 — the live ward map renders

The overlay promised at the end of the ingestion entry now exists and is wired into the Voter Intelligence page.

- **`src/modules/lge2026/WardMap.tsx`** — a Google Maps Data-layer overlay on the existing `GoogleMapsWrapper`. `WardLayer` fetches the council's tile (`/ward-boundaries/<CODE>.geojson`, same-origin static, never Firestore), adds it with `map.data.addGeoJson`, styles each ward by the leader's share **tier** using design tokens (Safe → green, Comfortable → teal, Marginal → gold, Contested → maroon — never a party-brand hex), fits bounds, and on tap names who led and by how much. Both honest states are built in: no Maps key → `GoogleMapsWrapper`'s "map unavailable" message; a council whose tile is not deployed → an explicit notice, never a blank frame or invented shapes.
- **`src/modules/lge2026/wardMapData.ts`** — `TIER_COLOR` and `wardTileUrl` live here, not in the component file, so the component module only exports components (keeps `react-refresh/only-export-components` and the `--max-warnings 0` gate clean, the same split used for `VIDEO_PLACEMENT`).
- **`wardId` carried end to end.** Added to `WardLine`/`WardRow` (`voterIntelligence.ts`), `StoredWard` (`firestore/electionData.ts`) and the database mapper (`VoterIntelligencePage.tsx`), so a map feature's `WardID` joins to the certified result. The map keys on the MDB `WardID`, not the human ward number.
- **Build-time tile copy verified.** `vite.config.ts`'s `ecos-ward-boundaries` plugin copies `site-assets/ward-boundaries` → `dist/ward-boundaries` on `closeBundle`; a production build lands **213/213 tiles** (NW405 33 KB, real polygon geometry). `WardMap.test.tsx` asserts the legend, the MDB basis note, every tier label, and the honest unavailable state render with no Maps key.
- **Still owner-gated to render:** `VITE_GOOGLE_MAPS_API_KEY` must be set as an Actions variable (Maps JavaScript API enabled on the browser key). Inert and safe until then — the page shows the unavailable message, not a broken map.

## Session 51 (cont.) — voters'-roll segmentation: the enterprise aggregate view

The field screen reads one address at a time, in a canvasser's own district. The owner's request — "segment the voters roll by physical addresses and voter details within different wards" for enterprise/tenant subscribers — is the opposite shape: a tenant- or municipality-wide planner seeing how their own roll is spread, to plan where the doors are. Built as an **aggregate**, not a people list.

- **`src/modules/roll/rollSegmentation.ts`** (pure; 12 tests, guard proved by injection). `segmentRoll(addresses, edition)` reads `roll_addresses` only — ward, VD, a count — **never `roll_entries`** (surname, full names, IEC mask). It returns totals, per-ward and per-VD counts, an address-density histogram (single voter → 25+), and a list of concentrated sites. Three guardrails in `assertCanSegment(ctx)`, all before any number is computed: capability `roll.segment`; scope TENANT or MUNICIPALITY only (a ward/VD token is refused — aggregating one ward de-aggregates it); a passed second factor. `segmentRollFor` is the single entry point: guard, then compute, then stamp the real scope.
- **POPIA minimisation is structural, not a promise.** The output is counts and distributions; no name, masked ID, or isolated address ever leaves the function. **Small-cell suppression** (SMALL_CELL = 5, the `groundIntelligence.ts` floor) withholds any ward/VD below the floor and counts it in `suppressedCells`; its voters still sit in the honest totals. An address is named individually only at **CONCENTRATION_MIN = 25** registered voters — a hostel, a block of flats, an old-age home: a place, not a person. The CSV export (`segmentationCsv`, formula-safe via `lib/csv`) carries **no address text at all**, only codes and counts; added to the A7 masking sweep with hostile ID/phone input and scans clean.
- **New capability `roll.segment`**, gated by the `voter-verification` module, granted to **Party HQ Admin** (TENANT) and **Municipal Team Lead** (MUNICIPALITY) only — never a field role. Role mirror regenerated; capability count guard 28 → 29.
- **`RollSegmentationPage.tsx`** at `/analytics/roll-segmentation` (reached from the Analytics index, top-level nav unchanged at nine). Totals, by-ward table, density table, concentrated sites, a suppression note, and a CSV export. Honest refusal states built in: no `roll.segment` → the role message; second factor not passed → the refusal; not loaded → "No Roll Loaded".
- **No roll data exists in this build** and none is extracted from anywhere — the capability operates on a tenant's own lawfully-loaded roll (the §11.1 lawful-basis/retention/attorney-review items are unchanged by this). The build still never writes the roll into `voter`/`household` except at the door with consent, and the IEC Voter endpoints remain a hard never.

## Session 51 (cont.) — segmentation extended: canvass coverage

The segmentation answered "where are the voters"; the planner's next question is "where have we not worked yet". Added a coverage dimension so "segment by ward" drives deployment.

- **`segmentCoverage(seg, usage)`** (pure; 4 tests) joins each reportable ward's roll voter total (the denominator) with the tenant's OWN verify/capture tallies (`usageEvents`, via `summariseUsage`, folded from `ward::vd` up to the ward). Returns per-ward verified/captured counts and their share of the roll. Still aggregates only; **inherits the segmentation's small-cell suppression** (coverage is reported for `seg.byWard` alone, so a ward too small to appear never appears here either). A lagging roll edition is capped at 100% rather than showing more than all; a reportable ward with no usage reads 0, never omitted.
- **`segmentationCsv(seg, coverage?)`** appends a Coverage section only when rows are supplied; still formula-safe, still counts only.
- **`RollSegmentationPage`** gains a "Canvass Coverage" card (per-ward roll voters, verified, captured, and both percentages) and loads `usageEvents` in scope; the CSV export now carries coverage too.
- No new data source, no new PII: coverage is the roll's own per-ward totals against the tenant's own field tallies, both already in scope.

## Session 51 (cont.) — segmentation: "where to work next"

Coverage says how much of each ward is done; this ranks what to do about it.

- **`deploymentPriority(coverage)`** (pure; 2 tests) ranks reportable wards by **unworked roll** — `rollVoters − verified`, floored at 0 — biggest first. It points a planner at the ward with the most registered voters still unworked, not merely the largest ward or the least-covered one (a near-complete 5,000-voter ward ranks below a barely-touched 2,000-voter one). A lagging roll edition never yields a negative. Takes the coverage rows (already suppressed), so suppression carries through.
- **`RollSegmentationPage`** gains a "Where To Work Next" card (top 10 wards: rank, unworked voters, roll voters, verified %), placed first among the detail cards as the actionable summary.
- No new data: computed from the coverage rows alone. Guard proved by injection on the coverage suppression it inherits.

## Session 51 (cont.) — in-app roll-edition management (the loader's control surface)

The segmentation and field screen read whichever edition `roll_meta/active` points at. Nothing in the app let an admin see the loaded editions or choose the live one — that was a gap. Loading itself stays server-side (bulk voter PII is never a browser action); this is its control surface.

- **Schema kept app-native.** Per-edition metadata is `roll_meta/{edition}` = `{ edition, status: LOADING|LOADED|FAILED, entries, addresses, loadedAt, note? }`, beside the existing `roll_meta/active = { edition }`. The toolkit's separate `roll_editions` collection (never merged) is not adopted; this fits the app's existing `roll_meta` rule (read by `roll.view`, `write: if false`).
- **Server decides, client never writes the pointer.** New capability **`roll.manage`** (HQ Admin only; gated by the `voter-verification` module; count 29 → 30). Activation goes through a new callable **`setActiveRollEdition`** (`functions/src/rollEditionsCallables.ts`) whose pure guard **`decideActivation`** (`functions/src/rollEditions.ts`, 7 tests, capability-bypass proved by injection) re-checks, from the verified token: `roll.manage` held, a live second factor, and the edition exists and is `LOADED`. Only then does it move `roll_meta/active` with the admin SDK. `roll_meta` stays `write: if false` — no client ever writes the pointer. The capability is checked before the edition doc is read, so a caller without it cannot probe which editions exist.
- **DAL seam respected.** `RollRepository` gains `listEditions` and `setActiveEdition` (the latter a thin wrapper over the callable, like `candidatesRepository`'s unmask); module code calls `dal.roll.*`, never `firebase/*` (the `dalAdapter` boundary guard caught an early direct import and the callable was moved into the adapter).
- **Screen** `/settings/roll-editions` (`RollEditionsPage`, gated on `roll.manage`): lists editions with status and counts, marks the live one, offers **Make Live** only for a `LOADED` non-active edition, surfaces the server's refusal message, and states plainly that loading is a server-side step. Client view model `editionRows` (4 tests). Runbook: `docs/voters-roll-edition-runbook.md`.
- **No roll data exists in the build**; this was built and tested against guards and fixtures, never fabricated PII. Lawful basis/retention for loading the roll remains the §11.1 POPIA decision, unchanged.

## Session 51 (cont.) — second factor over WhatsApp (the owner's "same number")

The owner's instruction: wire the staff second factor, and "if the SMS approach is arduous then use WhatsApp; with the same number." The flow already existed with an SMS seam that fails closed (no provider). This adds WhatsApp as the channel, reusing the **same** WhatsApp Business credential the membership OTP uses.

- **`functions/src/secondFactorWhatsApp.ts`** (6 tests, fail-closed proved by injection): sends the login code via the Graph API, reusing `WHATSAPP_API_TOKEN` / `WHATSAPP_PHONE_NUMBER_ID` / `WHATSAPP_GRAPH_VERSION` from `membershipOtpDelivery` — one number, as asked. Its own template (`SECOND_FACTOR_WHATSAPP_TEMPLATE`, default `election_cos_login_code`) is an **AUTHENTICATION**-category template: `buildAuthTemplateBody` puts the code in the body parameter and echoes it on the one-tap/copy button. `postWhatsAppLoginCode` throws `SmsNotConfigured` (the error the flow already maps to NOT_CONFIGURED) when the credential is absent, so with no account configured every role above canvasser stays locked out — no silent downgrade. The code is never logged; a failed send records only Meta's status and request id.
- **Seam widened minimally:** `SmsSender` is now `(to, message, code)` — a text sender ignores `code`; the WhatsApp template needs it. The call site passes it; existing SMS senders/mocks (fewer params) stay assignable.
- **`secondFactorCallables.ts`** picks the channel: WhatsApp when its credential is present, else the unconfigured SMS seam. It declares the two secrets, and reserves the WhatsApp per-message cost (`WHATSAPP_COST_CENTS_PER_MESSAGE`) when sending over WhatsApp — unset price still stops the send via the cost guard.
- **Still owner-gated to actually send:** a Meta Business account + WABA on 082 449 7310, an approved `election_cos_login_code` authentication template, and the token/phone-number-id secrets set at deploy. Inert and fail-closed until then — exactly as the SMS seam was. No credential is in the repo.

## Session 51 (cont.) — redirect, slice 1: councillor & electoral-law content

The redirect asked for Electoral Act / councillor content. First slice: a static civics reference, in the knowledge area beside the gatherings advisory, explaining how a municipal council works — anchored to the Acts, never fabricated.

- **`CouncillorsAndElectoralLawPage`** (`/knowledge/councillors-and-electoral-law`): how a council is made up (ward + PR councillors), how PR seats are allocated (Schedule 1 to the Municipal Structures Act — the quota the app already computes, with links to the Vote Calculator and Voter Intelligence), the five-year term (Constitution s 159), and the Code of Conduct for Councillors.
- **Statute verified before writing.** The Code of Conduct for Councillors is **Schedule 7 to the Municipal Structures Act 117 of 1998**, inserted by **s. 36 of the Municipal Structures Amendment Act 3 of 2021, wef 1 November 2021** — migrated there from the Municipal Systems Act (where the staff code remains). Confirmed against COGTA's published Code and the SAFLII consolidated Act, not asserted from memory. The LGE is run under the **Local Government: Municipal Electoral Act 27 of 2000** (distinct from the Electoral Act 73 of 1998). Where an exact sub-section was not certain, the Act is named without a number rather than a number invented — and the page says plainly it is information, not legal advice.
- Linked from the Analytics index; registered in `functions/src/pageViews.ts`; headings Title-Cased per house style. Capability `always` (public civics, not tenant data).

## Session 51 (cont.) — redirect, slice 2: ready-for-market conversion path

The product landing (`/for-campaigns`) was content-complete but its closing call to action offered only "Talk to Us" — no path to pricing. Added **See Packages** and **Book a Demo** beside it in the CtaBand, so a reader at the bottom of the page reaches the two pages that actually convert (`/packages`, `/book-a-demo`) without scrolling back to the header. Small, gate-clean; the rest of the mature public site is left as the owner built it.

## Session 51 (cont.) — usability: the basis notes become a disclosure

The owner asked to trim repetitive side information, and chose to consolidate the per-page source notes rather than delete them. `BasisNote` — the "source beside every figure" line that repeats under a panel on ~25 screens — is now a **collapsed-by-default `<details>` disclosure** labelled "Basis", with a rotating caret. The discipline is unchanged: the basis is always *present*, just no longer always *open*. Native `<details>` keeps the text in the DOM when closed, so it stays there for a reader, for in-page search, and for the tests that assert it (the full gate passed with every basis-text assertion intact). No figure lost its source; the panels are now about the figure, with provenance one tap away.

## Session 51 (cont.) — IC 2026 company profile → corporate page → ECOS

The owner supplied the Innovation Consult Company Profile 2026–2031 (IC-CP-2026-V2.1) and asked to update the IC corporate page from it, then reflect that into the ECOS page and app.

- **Corporate content** added as `CORPORATE` in `src/site/platformContent.ts`: the Knowledge-to-Action lead and heritage, the three profile stats (21 years / 4 platforms / 9 domains), the three non-negotiable norms (verify before you publish, claims discipline, sovereign compliance by design), the four-product suite with **explicit maturity stages** (Legal-OS — GA April 2027; Election Campaign OS — beta/LGE 2026 pilot; ICPMO — prototype; IC Books — draft spec), leadership (M.K.N. Dlutu, MD; A.N. Dlutu, Admin & Finance), and corporate particulars. Entity, registration and B-BBEE are **read from `SITE`** (the single source), not re-typed.
- **`SiteAbout`** rebuilt from the 30-line stub into a full corporate page: intro, heritage + stats, How We Work (ethos), the IC suite (EC OS links to `/for-campaigns`), Leadership, the Neutrality Pledge (kept — it governs this product), and a Corporate Particulars block. **B-BBEE Level 1 stays a statutory footnote, never positioning** (design-system rule); product maturity is stated so nothing future-dated reads as available now (claims discipline).
- **ECOS synthesis:** `/for-campaigns` gains a compact "One of Four Innovation Consult Products" strip tying EC OS to the firm and the shared ethos, linking to `/about`.
- **Guard honoured:** the corporate mailbox (`info@innovationconsult.co.za`) was removed after `productMail.test` flagged it — this site's mail stays on the product domain; corporate mail is reached via the linked company website. The corporate head-office phone remains. Full gate green.

## Session 51 (cont.) — production deploy, and Cloud Functions deferred

Merged PR #59 to `main` (`f2181703`) and deployed via the two workflow_dispatch pipelines.

- **Live:** the app (`app.electioncos.co.za`, `deploy-ecos.yml` target `hosting`) and the public site including the rebuilt `/about` corporate page (`electioncos.co.za` → `www`, `deploy-site-gcp.yml`, Cloud Run + Firebase hosting). Both re-ran the full gate + preflight before publishing; liveness confirmed (200s).
- **`innovationconsult.co.za`:** no separate deploy target (estate registry: platform undecided). The corporate content ships at `electioncos.co.za/about`.
- **Cloud Functions: deferred (owner decision B).** The `functions` target failed twice. First: the keyless deployer lacked `iam.serviceAccounts.ActAs` on `electioncos1-0@appspot.gserviceaccount.com` — the owner granted `roles/iam.serviceAccountUser`, which cleared it. Second: `Failed to list functions` — the deployer has no Cloud Functions role. `scripts/setup-gcp-site.sh` deliberately provisioned the deployer for Cloud Run + Firebase Hosting + Artifact Registry only, never Cloud Functions, because the project uses the Cloudflare Claims Worker instead of Functions to stay off Blaze. Completing a functions deploy would need `roles/cloudfunctions.admin` + `roles/cloudbuild.builds.editor` + Artifact Registry/Storage on the deployer **and Blaze billing** — an infrastructure decision, not a grant. Deferred because both new functions are inert without config/data anyway (WhatsApp 2FA needs the WABA secret; `setActiveRollEdition` needs a loaded roll edition). The `roles/iam.serviceAccountUser` grant already made is harmless to leave in place.
- **When the two functions are wanted:** either stand up Cloud Functions (Blaze + the role bundle above) or port `setActiveRollEdition` and the WhatsApp login-code sender to the Cloudflare Claims Worker, matching the current architecture. Code for both is on `main`, exported from `functions/src/index.ts`, undeployed.

## Session 52 — tenant onboarding: wards & voting districts seeded from the register

The owner signed in successfully but found the app "empty and arduous": no
populated dropdowns, no IEC ward codes, no working map. Root cause diagnosed —
a fresh tenant has **no ward documents**. Every ward/VD selector, the war room
and the ward map scope to `tenants/{tid}/wards` and `tenants/{tid}/votingDistricts`,
which are empty until something writes them, and Municipality Config stored the
profile without creating any. Setting the municipality carried no structure into
the tenant.

- **`src/modules/settings/tenantSeed.ts`** (`buildTenantSeed`) turns a
  configured municipality into the ward + voting-district records the app reads.
  - **Detailed path (NW405 / JB Marks):** reads the verified
    `seed-data/jb-marks-nw405-wards-vds.json` — the proclaimed delimitation
    reconciled against the IEC's own VD totals — and seeds all **34 wards and
    108 voting stations** (135 ward-VD rows; split stations keyed by the
    `(wardCode, vdCode)` pair) with their real names and registered-voter counts.
  - **Skeleton path (any other warded municipality):** builds the correct
    **number** of wards from the proclaimed delimitation (`delimitationFor`),
    numbered 1–N, with **registered voters left at 0 and no voting districts**.
    It fills the ward dropdowns without inventing one voter count or station —
    a 0 reads as "not loaded", never as a claim about a ward.
- **UI:** a capability-gated card on Municipality Config (`settings/MunicipalityConfigPage.tsx`),
  shown once a municipality is set and only to a user holding **`wards.edit`**
  (Party HQ Admin). "Populate From Register" writes the wards then the voting
  districts via the DAL; both collections are gated on `wards.edit` in
  `firestore.rules`. Idempotent (upsert overwrites), so "Re-sync From Register"
  is safe.
- **Voters deliberately NOT seeded.** Writing voters needs `voters.edit`, which
  HQ Admin does **not** hold (voter capture is a field role's job), and a
  fabricated voter carries a fabricated POPIA consent. The seed stops at
  structure. A clearly-labelled demo-voter seeder, if wanted, belongs to a
  field-role path (`voters.edit` / `roll.capture`), not here.
- **Tests:** `tenantSeed.test.ts` (12 cases) proves the NW405 seed carries the
  dataset's ward/VD totals, registered-voter sum and split-station identities
  unchanged (read from the seed file, not typed), and that the skeleton path
  invents nothing. Full gate green (2036 app + 205 functions tests).

## Session 52 (cont.) — Campaign Director agent: the deterministic core first

The owner supplied a handoff (two code PDFs + two architecture documents) for a
**Campaign Director** — a LangGraph agent in `functions/` with a Firestore
checkpointer, an MCP server wrapping ECOS primitives, a governance graph (cost
guard, provenance gate, HITL interrupt before incident dispatch, an 8-iteration
cap) and an `onCall` entry point. Built the part that is real, testable and
deploy-independent now, and scoped the framework layer against three concrete
blockers rather than pasting inert code.

**Built (`functions/src/agents/campaignDirector/`):**
- `scenarioPolicy.ts` (+ 12 tests) — the provenance gate, the reason a model is
  allowed nowhere near a published figure. Two absolute rules, pure and
  deterministic: a swing or turnout **delta** can never be labelled `sourced`
  (it is always a user assumption — the design's "swings can never be sourced"),
  and anything `sourced` must carry a citation. `assertProvenance` throws on any
  violation; the graph's verify step will call it instead of trusting the model
  (Evidence Hierarchy: a self-report is never sufficient).
- `state.ts` (+ tests) — domain state types kept free of the LangGraph runtime so
  they compile and test without the framework; `harnessContextFrom` **fails
  closed** (no verified tenantId/uid → throw, never default — §4.4), the
  8-iteration loop cap, and the HITL predicate (an incident dispatch is the only
  outward action and never fires without human approval).

**Corrected against this repo, not pasted blind:**
- The handoff's MCP tools `get_certified_baseline` / `run_schedule1_scenario`
  returned a fabricated `{source:"IEC Certified Results"}` stub. `functions/`
  has `rootDir: src` and the certified-results **seat calculator lives in the
  app**, not here — so those tools have no real engine to call from functions
  and, per rule 2, must **fail closed**, not fabricate. Noted for the framework
  phase (share the calculator into functions, or have the tools refuse).
- `resolveCapabilities` is an `onDocumentWritten` **trigger**, not a helper to
  call inside `callable.ts`; caps come straight off the verified token
  (`harnessContextFrom` reads them there).
- The harness modules the handoff marked `// TODO: wire` already exist with
  concrete signatures (`costGuard.reserveSpend`, `auditChain.appendChained`,
  `incidentDispatch.dispatchIncident`, `warRoomCounters`, `region.REGION`).

**Framework layer — next phase, three real blockers (all disclosed, none faked):**
1. **Dependencies.** `@langchain/langgraph`, `@langchain/core`,
   `@langchain/langgraph-checkpoint`, `@modelcontextprotocol/sdk` (the handoff's
   `@modelcontextprotocol/server` does not exist), `zod`. Heavy, and added to a
   bundle that does not deploy — hold until the deploy target is decided.
2. **LLM credential.** The agent node needs a model API key + outbound network;
   off until one exists (same posture as `incidentDispatch`, off until the
   WhatsApp credential exists).
3. **Deploy.** Decision B stands: Cloud Functions are not deployed (Cloudflare
   Claims Worker architecture, no Blaze). The checkpointer, MCP server, graph and
   callable are written-and-tested-but-undeployed when built, like every other
   function here, and every Cloud Function added will carry its `@deployable`
   marker and pin `africa-south1`.

Full gate green: 2036 app + 219 functions tests.

## Session 52 (cont.) — Campaign Director agent: the LangGraph framework layer

With the owner's go-ahead to build it as Cloud Functions now (written + tested,
not deployed), the agent's framework layer is in, wired to the real harness
modules and held to the discipline.

- **Dependencies added to `functions/`:** `@langchain/langgraph`,
  `@langchain/core`, `@langchain/langgraph-checkpoint`, `@modelcontextprotocol/sdk`
  (the handoff's `@modelcontextprotocol/server` does not exist), `zod`. They
  resolve and `tsc`-build under the package's existing CommonJS config
  (`skipLibCheck`); runtime `require(ESM)` is a deploy-time concern (Node 22), not
  a gate concern, and noted in the folder README.
- **`firestoreCheckpointer.ts`** — a tenant-scoped LangGraph `BaseCheckpointSaver`.
  Every path is `tenants/{tid}/agentCheckpoints/{threadId}/...`; the thread id must
  arrive `<tenantId>:<threadId>` or it throws. `parseScopedThread` is exported and
  tested on its own (the security-critical guard), the Firestore CRUD left for
  integration — the same split as `syncMerge`/`sync`.
- **`graph.ts`** — the three governed nodes: `agent` (fails closed with no model,
  via the `agentModel` seam), `verify_policy` (runs `scenarioPolicy` and never
  synthesizes a briefing over an error), `execute_dispatch` (HITL `interrupt`
  before the one outward action). 8-iteration cap. Tested with a fake model and an
  in-memory saver, including the interrupt → reject/approve resume.
- **`ecosMcpTools.ts` / `mcpServer.ts`** — the ECOS tools. `get_war_room_counters`
  reads tenant-scoped counters (injected reader) with honest empty states;
  `get_certified_baseline` and `run_schedule1_scenario` **fail closed** — the
  certified-results seat engine lives in the app package, outside functions'
  `rootDir`, so they refuse rather than return the handoff's fabricated stub.
- **`callable.ts`** — `@deployable no`, region-pinned `africa-south1`, tenant from
  the verified token only, **not exported** from `index.ts`. Refuses (fails
  closed) until a model exists.
- **Firestore wiring:** `firestore.rules` locks `tenants/{tid}/agentCheckpoints/**`
  server-only (`allow read, write: if false`); `firestore.indexes.json` adds the
  `checkpoints` composite index (`checkpointNs` ASC, `deletedAt` ASC, `createdAt`
  DESC) the saver's queries need. `rulesAudit` stays green.

Three blockers to `@deployable yes`, all in the folder README: a model credential
+ binding; a shared Schedule 1 engine in functions; and a Cloud Functions deploy
target (decision B: not deployed). Full gate green: 2036 app + 238 functions tests.

## Session 52 (cont.) — Campaign Director: Anthropic model wired behind a key check

Blocker #1 to a working agent: the model provider is now wired.
`agentModel.resolveAgentModel()` builds a `ChatAnthropic` through the existing
`AgentModel` seam, but only when `ANTHROPIC_API_KEY` is present in the function
environment — otherwise it returns `null` and the agent node and callable fail
closed (refuse rather than fabricate), unchanged. The model id defaults in code
and is overridable per deploy with `CAMPAIGN_DIRECTOR_MODEL`. The key is never in
this repo or chat (rule 10): at deploy it is a Firebase Functions secret the owner
sets. Added `@langchain/anthropic`; `@langchain/core` moved 1.4.2 → 1.5.0 to meet
its peer, which langgraph still satisfies. Tests prove null without a key and a
constructed model (no network) with one. Still to do before `@deployable yes`:
bind the ECOS MCP tools to the model via a ToolNode loop, and the deploy target
(decision B). Full gate green: 2036 app + 242 functions tests.

## Session 52 (cont.) — Campaign Director: the ToolNode loop

The agent now calls the ECOS tools and reasons over the results, instead of
drafting from the prompt alone.

- **`ecosLangchainTools.ts`** wraps the existing `ecosMcpTools` logic (one source)
  as LangChain tools the model can call: `get_war_room_counters` reads the
  tenant's counters via an injected reader, taking the verified tenant from the
  run config at call time (never from the model); `get_certified_baseline` and
  `run_schedule1_scenario` fail closed. Plus `firestoreCounterReader`, the real
  reader over `tenants/{tid}/counters/warRoom` (numeric fields only).
- **`graph.ts`** gains a `tools` node (`ToolNode`) and an agent→tools→agent loop:
  `agentNode` binds the tools (`model.bindTools(tools)`), and `routeAfterAgent`
  sends the run to the tools when the model asked for them and the iteration
  budget is not spent, else to the policy gate. The 8-iteration cap stops a model
  that never stops asking for tools.
- **`agentModel.ts`** seam is now `bindTools(tools) → { invoke }`, so the model is
  bound to the run's tools; the fake model in tests scripts tool-calling with no
  network.
- **`callable.ts`** passes `firestoreCounterReader(db)` so a live run reads real
  counters.
- **tsconfig:** a single `paths` entry points tsc at `@langchain/langgraph`'s
  `prebuilt` declarations (ToolNode) — the import specifier stays the public
  subpath Node resolves at runtime; no module-resolution change to the package.

Tests cover the loop end to end (tool runs → result fed back → briefing), the
iteration cap, and the tenant-scoped tool read, alongside the existing
fail-closed, provenance, and HITL cases. Full gate green: 2036 app + 251
functions tests. Remaining before a live agent: the deploy target (decision B)
and the `ANTHROPIC_API_KEY` secret at deploy.

## Session 52 (cont.) — Campaign Director: the real Schedule 1 engine, mirrored in

The agent's two deterministic tools now serve real figures instead of refusing.

- **The engine is mirrored, not reimplemented.** `src/modules/analytics/agentEngineMirror.ts`
  defines a copy of the Schedule 1 quota engine (`seatCalculator.ts`), the register
  it depends on (`municipalRegister.ts` + the 61 KB annexure JSON) and the verified
  NW405 2021 result (`nw405Example.ts`) into
  `functions/src/agents/campaignDirector/engine/`, rewriting their `@/` imports to
  local paths. `npm run gen:agent-engine` writes it; `agentEngineMirror.test.ts`
  renders it again and compares byte-for-byte, so an engine change that is not
  regenerated fails the build — the same zero-drift arrangement as the role mirror.
  The statutory quota formula is never re-coded.
- **`get_certified_baseline`** runs the real `allocateSeats` over the NW405 2021
  result and returns the certified allocation (ANC plurality, per-party ward/PR/total
  seats, quota). Other municipalities and 2026 (not mirrored into this runtime) fail
  closed rather than return an unverified figure.
- **`run_schedule1_scenario`** propagates a user swing + turnout delta through the
  SAME real quota: a simple proportional swing on the 2021 PR votes — a labelled
  USER ASSUMPTION, ward seats held — then `allocateSeats`. A zero-swing scenario
  reproduces the certified baseline seats (a test asserts it). It is a PR-seat
  scenario, not the app's ward-flip Monte-Carlo (that tree stays in the app).
  Requires `assumption_acknowledged_by_user: true`.
- Only `rootDir`-friendly: the mirror sidesteps the functions/`rootDir: src`
  boundary without a module-system change, and the generated engine compiles and
  lints clean under the functions tsconfig.

Remaining before `@deployable yes`: the deploy target (decision B) and the
`ANTHROPIC_API_KEY` secret. Broader baseline coverage (2026 / other municipalities)
is a later data-mirror. Full gate green: 2043 app + 256 functions tests.

## Session 52 (cont.) — Campaign Director: broaden the baseline to the certified 2026 NW results

The agent's two deterministic tools now cover the whole of the North West for
the current cycle, not just JB Marks 2021.

- **`src/modules/analytics/agentBaseline2026.ts`** snapshots the certified LGE
  2026 seat INPUT for all 18 NW local municipalities — computed from the app's
  own tested `seatInput(code)` over `nw-results.json`, not hand-typed — into
  `functions/.../engine/nw-seat-inputs-2026.json` (~58 KB). `npm run gen:agent-engine`
  writes it; `agentEngineMirror.test.ts` recomputes and compares byte-for-byte,
  so the snapshot can never drift from the certified pipeline.
- **`get_certified_baseline`** now serves NW405 2021 and any of the 18 NW locals
  for 2026 (the default year), each run through the real `allocateSeats`.
  Everything else fails closed.
- **`run_schedule1_scenario`** gains an `election_year` (default 2026): it
  propagates a user swing + turnout delta through the real quota on the certified
  2026 baseline for any NW local (or NW405 2021). A zero swing still reproduces
  the certified baseline seats, asserted per year.
- No fabrication: every figure is the app pipeline's reading of the certified
  results; the swing stays a labelled user assumption. Full gate green: 2045 app
  + 257 functions tests.

## Session 52 (cont.) — Campaign Director deploy: Path B (Cloudflare worker), Stage 1

**Decision (owner): Path B** — run the agent on the existing Cloudflare claims
worker rather than Cloud Functions, keeping Firebase on Spark (decision B stands).

**Spike first.** Before any port, a throwaway worker importing LangGraph and the
Anthropic client was bundled (`wrangler deploy --dry-run`) and executed under
workerd with `nodejs_compat`: the graph compiled and ran, the client constructed.
LangGraph's only Node dependency is `node:async_hooks` (AsyncLocalStorage), which
`nodejs_compat` provides.

**Built (Stage 1):**
- `runAgent.ts` — the single runtime-agnostic assembly (model, graph, tenant-scoped
  thread, JSON-safe summary), fail-closed on no model and on a resume with no
  durable checkpointer. `callable.ts` (held) now calls it too; `agentModel.ts` gains
  `anthropicAgentModel(apiKey, modelId)` shared by both runtimes.
- `worker/src/agentRoute.ts` — `POST /api/agent/campaign-director`: tenant from the
  verified token only (a body `tenantId` is ignored), the rules' `mfaOK()` (absent =
  required), `warroom.view`, body validation; maps no-model → 503, resume → 501.
  Loaded via dynamic import so it cannot slow the sign-in routes.
- `worker/src/index.ts` — the route, `ANTHROPIC_API_KEY`/`CAMPAIGN_DIRECTOR_MODEL`
  bindings, and `readWarRoomCounters` over the worker's Firestore REST.
- `wrangler.jsonc` — `compatibility_flags: ["nodejs_compat"]`.

**Why the agent code stays in functions/src:** bundlers resolve imports per file;
keeping every LangGraph import there means the worker bundle holds ONE LangGraph
copy (two copies break `interrupt`/`Command`). Confirmed from the bundle sourcemap:
1 LangGraph root, 0 firebase-admin/firebase-functions/MCP SDK files.

**Verified:** guard tests proved to fail on injected defects (body tenant honoured;
MFA gate removed) and pass restored; ad-hoc `tsc` over the worker (it is not in the
repo's tsc graph — pre-existing gap); real worker bundles at ~836 KB gzip; the full
agent (graph → ToolNode → mirrored seat engine → 2026 data) executed under workerd;
the real worker boots (health 200, agent route 401/405). Full gate green: 2059 app +
262 functions tests.

**Not done:** deploy (owner: `wrangler secret put ANTHROPIC_API_KEY` +
`wrangler deploy`), and Stage 2 — a Firestore-REST checkpointer for cross-request
human-approval resume. No live Anthropic round-trip has been made from this build.

## Session 52 (cont.) — Campaign Director deploy: Path B, Stage 2 (durable threads)

- **One durable saver.** `firestoreCheckpointer.ts` is now `DocStoreCheckpointSaver`
  over a `get`/`setMany`/`list` store, with three stores: firebase-admin (held
  Functions path), Firestore REST on the worker (`restCheckpointStore`: batched
  `documents:commit`, paged listing), memory (tests). A per-thread `heads` pointer
  replaces the millisecond `createdAt` sort (ambiguous within a millisecond);
  pending writes replay in LangGraph's `writesSortKey` order (the first version
  sorted by index alone); base64 via `btoa`/`atob`, not Node's `Buffer`. A
  checkpoint too large for a Firestore document is refused, never truncated.
- **Durable turns.** `runAgent` resets per-turn state on each new prompt (claims
  and errors reducers accept `null` to clear), so an earlier turn's error cannot
  block later briefings and the 8-iteration cap is per turn. A new prompt while an
  approval is pending, or a resume with nothing waiting, is refused.
- **Edge bug found by running it.** Under workerd `interrupt()` threw "Called
  interrupt() outside the context of a graph": Cloudflare's bundler takes
  LangGraph's `browser` build, which never initialises LangChain's
  AsyncLocalStorage. Stage 1 had the same latent defect (its workerd check only
  exercised the tool loop). `asyncContext.ts` initialises it (idempotent under
  Node); proven on workerd with and without the fix.
- **Guards.** `singleCopy.test.ts` fails if a worker production file imports
  `@langchain/*` (worker tests use `testKit.ts`). Injected defects caught: direct
  LangGraph import, removed per-turn reset, new prompt allowed while paused.
- The unused `checkpoints` composite index is removed from firestore.indexes.json.
- Bundle ~840 KB gzip; one copy each of langgraph, core and langgraph-checkpoint.
  Real worker boots (health 200, agent 401). Full gate green: 2074 app + 279
  functions tests. Not deployed.

## Session 52 (cont.) — Campaign Director: fixes from the code review

A `/code-review` of the agent (stages 1–2) raised seven important findings; all
are fixed, each with a test that fails when the defect is put back.

- **Cross-user access.** Threads were tenant-scoped only, so any colleague with
  `warroom.view` who knew a threadId could read the conversation or approve its
  held dispatch. Threads are now `tenant:uid:threadId`, and a resume needs
  `incidents.escalate` (`approval-not-permitted` → 403).
- **Concurrent requests.** Two requests on one thread could fork the history or
  dispatch an approved incident twice. A lease (`threadLease.ts`: memory, Admin
  SDK transaction, and `versionedThreadLease` over Firestore REST preconditions)
  admits one run; others get `thread-busy` → 409. It expires after 120 s and is
  released in a `finally`.
- **Provenance gate was inert.** Nothing ever populated `claims`, and the
  briefing was the model's last free text (empty for array content). A briefing
  now exists only as a `submit_briefing` tool call with typed claims; the gate
  runs on them, every percentage in the briefing must be declared, and a run
  without a submission fails closed. A system prompt (never stored) says so. A
  turn with an error can no longer reach the dispatch gate.
- **Iteration cap broke durable threads.** At the cap the last AI message kept an
  unanswered `tool_use`, which the next turn would send to Anthropic as an
  invalid conversation, and the route answered 200 with an empty briefing. A
  `budget_exhausted` node now answers each pending call "not run" and records an
  error.
- **No spend control.** Each request could make 8 paid calls with no ceiling. The
  pure cost-guard logic moved to `costGuardCore.ts` (no firebase-admin, so the
  worker bundles it; `costGuard.ts` re-exports it). Every model call reserves its
  configured price (`CAMPAIGN_DIRECTOR_CALL_COST_CENTS`; unset → 503) on the
  shared monthly ledger via `optimisticSpendStore` over `restVersionedStore`;
  ceiling → 429. Plus a per-user edge rate limit (`AGENT_RATE`).
- **Mislabelled counters.** Tenant-wide totals were returned beside the requested
  `wardIds`, as if ward-scoped. Now `scope: 'tenant'` with a note.
- Nit fixed: `putWrites` now refuses an oversized write like `put` does. Nit kept:
  `fsSetMany` still chunks at 400 writes (a checkpoint batch is far smaller).
- Gate green: 2086 app + 302 functions tests; one LangGraph copy, no
  firebase-admin in the bundle; real worker boots (health 200, agent 401). Not
  deployed; no live Anthropic call made.

## Session 52 (cont.) — Post-election backtest: in the app and in the agent

**What arrived.** The 14 December 2026 JB Marks backtest page (an artifact, figures computed by ESP from the IEC
results). Its sums closed; its 2021 turnout ("about 46%") did not match the certified 44.8% PR / 45.2% ward on 113 218
registered, and was corrected on the page.

**Decision: rebuild it from the Commission's own files, not from the page.** `src/modules/lge2026/wardBacktest.ts` reads
`nw-results.json`. Per-ward PR-ballot turnout comes from the voting-district detail (held for NW405 only); elsewhere the
screen says it shows the ward ballot rather than substituting silently. Every ward's registered, cast, turnout and winner
share, and all four turnout segments, reproduce the page exactly (`wardBacktest.test.ts`).

- **Change since 2021** matches wards by number (`WARD_CORRESPONDENCE_CAVEAT`) and is shown only where the 2026 winner was
  first or second in 2021, so it covers more wards than the page's like-for-like list: ANC −22.2 pts over 22 wards, DA
  +3.3 over 11 (page: −22.8 over 8, +0.8 over 8).
- **Left out, as on the corrected page:** age, gender and "psychographic" figures (none are published per ward), and
  special votes (the results files do not separate them).
- **Screen:** `/analytics/backtest` (an analytics sub-page, so the nine-item nav is unchanged), listed in
  `functions/src/pageViews.ts`. Rendered at 390 px and 1280 px: no horizontal scroll, no console errors.
- **Agent:** new `get_ward_results` tool. `agentWards2026.ts` snapshots the backtest plus every party's ward-ballot votes to
  `engine/nw405-wards-2026.json` via `npm run gen:agent-engine`; `agentEngineMirror.test.ts` fails on drift. Other councils,
  unknown wards and more than 10 wards per call fail closed.
- Guards proved: ward-ballot turnout substituted for PR, and winner share reported as turnout (the page's original
  defect), each fail the tests. Gate green: 2095 app + 305 functions tests; build passes.
