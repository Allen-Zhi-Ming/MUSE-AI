import assert from "node:assert/strict";
import { localDateString } from "../src/utils/calendarDate";

assert.equal(localDateString(new Date(2026, 11, 31, 23, 59)), "2026-12-31");
assert.equal(localDateString(new Date(2027, 0, 1, 0, 1)), "2027-01-01");
assert.equal(localDateString(new Date(2028, 1, 29, 12)), "2028-02-29");
console.log("CALENDAR_LOCAL_DATE=PASS");
