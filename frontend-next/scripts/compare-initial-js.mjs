import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const [baselinePath, candidatePath] = process.argv.slice(2);
if (!baselinePath || !candidatePath) throw new Error("Usage: node compare-initial-js.mjs baseline.jsonl candidate.jsonl");
const fields = ["scripts","decodedScriptBytes","estimatedGzipScriptBytes","htmlBytes","htmlGzipEstimate"];
function read(path) {
  const rows = readFileSync(path,"utf8").replace(/^\uFEFF/,"").trim().split(/\r?\n/).map(line=>JSON.parse(line));
  const result = new Map();
  for (const row of rows) {
    assert.equal(typeof row.route,"string");
    assert.ok(!result.has(row.route),"Duplicate route: "+row.route);
    for (const field of fields) assert.ok(Number.isFinite(row[field]) && row[field]>=0, "Invalid "+field);
    result.set(row.route,row);
  }
  return result;
}
const baseline=read(baselinePath), candidate=read(candidatePath);
assert.deepEqual([...baseline.keys()].sort(),[...candidate.keys()].sort(),"Route sets must match");
const rows=[];
for (const [route,before] of baseline) {
  const after=candidate.get(route);
  for (const field of fields) rows.push({
    route,metric:field,before:before[field],after:after[field],
    delta:after[field]-before[field],
    changePct:before[field] ? Number(((after[field]-before[field])/before[field]*100).toFixed(2)) : null
  });
}
console.table(rows);
