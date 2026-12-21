import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { MAX_DEPTH, nesting, parseJson } from "../src/json.js";

const nested = (levels, inner = "1") => "[".repeat(levels) + inner + "]".repeat(levels);

test("ordinary documents parse as JSON.parse parses them", () => {
  for (const text of ['{"a":1}', "[1,2,[3]]", '"plain"', "42", "null", '{"s":"[{]}","e":"\\"[["}', ' { "x" : [ ] } ']) {
    assert.deepEqual(parseJson(text), JSON.parse(text));
  }
  assert.throws(() => parseJson("{nope"), SyntaxError);
});

test("nesting counts brackets outside strings only", () => {
  assert.equal(nesting("1"), 0);
  assert.equal(nesting('{"a":[1,{"b":[]}]}'), 4);
  assert.equal(nesting('{"a":"[[[[[[[[[[[[[[[[[[[["}'), 1);
  assert.equal(nesting('["\\"[[[[", ["\\\\"]]'), 2);
  assert.equal(nesting(nested(100), 5), 6);
});

test(`up to ${MAX_DEPTH} levels parse; deeper is refused before V8's parser sees it`, () => {
  assert.deepEqual(parseJson(nested(MAX_DEPTH)), JSON.parse(nested(MAX_DEPTH)));
  assert.throws(() => parseJson(nested(MAX_DEPTH + 1)), { name: "SyntaxError", message: /deeper than 16 levels/ });
  // The shape from the V8 report: thousands of unclosed arrays.
  const report = "[1,\n".repeat(10000) + "1]";
  assert.throws(() => parseJson(report), { message: /deeper than/ });
  assert.equal(report.split("\n").length, 10001);
});

test("the dashboard preload's copy of the check agrees", () => {
  const source = readFileSync(new URL("../src/preload-dashboard.cjs", import.meta.url), "utf8");
  const body = source.match(/const tooDeep = (\(text\) => \{[\s\S]*?\n\});/)[1];
  const tooDeep = new Function(`return ${body}`)();
  for (const text of [nested(MAX_DEPTH), nested(MAX_DEPTH + 1), '{"a":"[[[[[[[[[[[[[[[[[[[["}', '["\\"' + "[".repeat(20) + '"]', "[1,".repeat(500)]) {
    assert.equal(tooDeep(text), nesting(text, MAX_DEPTH) > MAX_DEPTH, text.slice(0, 40));
  }
});
