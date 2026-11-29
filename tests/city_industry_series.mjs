import assert from "node:assert/strict";
import { chartRows, jobIndustries, gdpIndustries } from "../web/js/ext/cityView/model.js";

import { industryShare } from "../web/js/ext/cityView/fmt.js";

assert.equal(industryShare({ value: 78 / 761866, less_than: .001 }), "<0.1%");
assert.equal(industryShare({ value: 0, less_than: .001 }), "0.0%");
assert.equal(industryShare({ value: .001, less_than: .001 }), "0.1%");

const base = { unit: "%", period: "Census 2011", caption: "Resident worker share", source: "b18" };
const field = (value, extra = {}) => ({ ...base, label: "Mining", value, ...extra });
const fields = {
  mining: field(.2),
  construction: field(0),
  missing: field(null),
  mismatched: field(2, { unit: "jobs" }),
  differentCohort: field(.4, { caption: "Workplace share" }),
  differentPeriod: field(.5, { period: "2026" }),
};
assert.deepEqual(chartRows({ ...base, fields }, "%").map(({ key, value }) => [key, value]), [
  ["mining", .2], ["construction", 0],
]);
assert.deepEqual(chartRows({ ...base, fields }, "INR"), []);
const nation = { nation: { employed: 100, jobs: { mining: 10 }, gdp_by_industry: { mining: 20 } } };
const city = { employed: 80, jobs: { mining: 40 }, workforce_shares: { ...base, fields } };
const resident = jobIndustries(city, nation, city.workforce_shares);
assert.deepEqual(resident.map(({ key, share, lq }) => [key, share, lq]), [
  ["mining", .2, null], ["construction", 0, null],
]);
assert.equal(jobIndustries(city, nation)[0].jobs, 40);
const output = { unit: "INR", period: "FY 2025-26", caption: "Sector output", source: "gsva", estimated: true };
const gdp = { gdp: 100, gdp_by_industry: { manufacturing: 999 }, sector_chart: {
  ...output, total: 100, fields: { mining: { ...output, label: "Mining", value: 20 }, bogus: field(.2) },
} };
assert.deepEqual(gdpIndustries(gdp, nation).map(({ key, value, share, lq }) => [key, value, share, lq]), [["mining", 20, .2, null]]);
