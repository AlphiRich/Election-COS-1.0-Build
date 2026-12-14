/**
 * Security review 2026-11-30, H2 — cross-ward overwrite, run against the real firestore.rules
 * in the Firestore emulator. Like appRules.emulator.ts this is NOT picked up by the app's
 * vitest (`@firebase/rules-unit-testing` does not install against this tree's peers): copy it
 * into the voters-roll toolkit's test/ folder, set APP_RULES to the absolute path of
 * election-cos-app/firestore.rules, start the Firestore emulator on 127.0.0.1:8080 and run it.
 *
 * .github/workflows/rules-emulator.yml does all of that on every change to the rules. The static guard in
 * src/rulesAudit.test.ts covers the rule text; this file is what proves the behaviour.
 */
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, it } from "vitest";
import { initializeTestEnvironment, assertSucceeds, assertFails, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, setDoc, updateDoc } from "firebase/firestore";

let env: RulesTestEnvironment;
const RULES = process.env.APP_RULES ?? "../../../election-cos-app/firestore.rules";
const T = "t1";
const OWN = "NW405-W31";
const OTHER = "NW405-W32";
// mfaRequired:false so tenantOK() passes; the scope is the thing under test.
const wardUser = { tenantId: T, mfaRequired: false, geoScope: "WARD", wardScope: OWN, caps: ["voters.view", "voters.edit", "diary.view", "diary.edit"] };
const hqUser = { ...wardUser, geoScope: "TENANT", wardScope: undefined };

const voter = (wardCode: string, o = {}) => ({ tenantId: T, wardCode, vdCode: "86999001", firstName: "A", popiaConsentGiven: true, ...o });
const household = (wardCode: string) => ({ tenantId: T, wardCode, vdCode: "86999001", addressLine: "1 Street" });
const diary = (wardCode: string) => ({ tenantId: T, wardCode, vdCode: "86999001", activityType: "CANVASS" });
const gathering = (wardCode: string) => ({ tenantId: T, wardCode, vdCode: "86999001", noticeStatus: "NOT_LODGED" });
const task = (wardCode: string) => ({ tenantId: T, wardCode, vdCode: "86999001", title: "x" });

const SEED: [string, (w: string) => object][] = [
  ["voters", voter],
  ["households", household],
  ["diaryEntries", diary],
  ["gatherings", gathering],
  ["tasks", task],
];

beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: "demo-ecos-app", firestore: { rules: readFileSync(RULES, "utf8"), host: "127.0.0.1", port: 8080 } });
  await env.withSecurityRulesDisabled(async (c) => {
    const d = c.firestore();
    for (const [col, make] of SEED) {
      await setDoc(doc(d, `tenants/${T}/${col}/own`), make(OWN));
      await setDoc(doc(d, `tenants/${T}/${col}/other`), make(OTHER));
    }
  });
});
afterAll(() => env.cleanup());

describe("H2: ward-scoped users cannot overwrite another ward's records", () => {
  const db = (claims: object = wardUser) => env.authenticatedContext("u1", claims).firestore();

  for (const [col, make] of SEED) {
    it(`${col}: refuses overwriting another ward's record with own wardCode`, () =>
      assertFails(setDoc(doc(db(), `tenants/${T}/${col}/other`), make(OWN))));
    it(`${col}: refuses moving an own record into another ward`, () =>
      assertFails(updateDoc(doc(db(), `tenants/${T}/${col}/own`), { wardCode: OTHER })));
    it(`${col}: refuses changing tenantId`, () =>
      assertFails(updateDoc(doc(db(), `tenants/${T}/${col}/own`), { tenantId: "t2" })));
    it(`${col}: still allows editing an own-ward record`, () =>
      assertSucceeds(updateDoc(doc(db(), `tenants/${T}/${col}/own`), { vdCode: "86999001" })));
    it(`${col}: tenant-wide role may edit any ward (TODO(decision) on immutability)`, () =>
      assertSucceeds(updateDoc(doc(db(hqUser), `tenants/${T}/${col}/other`), { vdCode: "86999001" })));
  }

  it("refuses creating a record that names another tenant", () =>
    assertFails(setDoc(doc(db(), `tenants/${T}/voters/new1`), voter(OWN, { tenantId: "t2" }))));
  it("allows creating an own-ward record", () =>
    assertSucceeds(setDoc(doc(db(), `tenants/${T}/voters/new2`), voter(OWN))));
});
