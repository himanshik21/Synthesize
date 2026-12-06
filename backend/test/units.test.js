import { test } from "node:test";
import assert from "node:assert/strict";
import { chunkText } from "../src/services/summarizer.js";
import { parseJsonLoose } from "../src/utils/helpers.js";
import { youtubeId } from "../src/services/extractors/youtube.js";
import { assertPublicUrl } from "../src/utils/safeFetch.js";

test("chunkText keeps chunks under the size and loses nothing", () => {
  const text = Array.from({ length: 50 }, (_, i) => `Paragraph ${i} ` + "word ".repeat(40)).join("\n\n");
  const chunks = chunkText(text, 1000);
  assert.ok(chunks.every((c) => c.length <= 1000));
  assert.equal(chunks.join("\n\n").replace(/\s+/g, " "), text.replace(/\s+/g, " "));
});

test("parseJsonLoose handles fences and surrounding prose", () => {
  assert.deepEqual(parseJsonLoose('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(parseJsonLoose('Sure! {"a":{"b":2}} hope that helps'), { a: { b: 2 } });
  assert.throws(() => parseJsonLoose("no json"));
});

test("youtubeId understands common URL shapes", () => {
  assert.equal(youtubeId("https://youtu.be/jNQXAC9IVRw?t=3"), "jNQXAC9IVRw");
  assert.equal(youtubeId("https://www.youtube.com/watch?v=jNQXAC9IVRw&list=x"), "jNQXAC9IVRw");
  assert.equal(youtubeId("https://www.youtube.com/shorts/jNQXAC9IVRw"), "jNQXAC9IVRw");
  assert.equal(youtubeId("https://example.com/watch?v=abc"), null);
});

test("assertPublicUrl blocks private and non-http targets", async () => {
  for (const u of ["http://127.0.0.1", "http://10.0.0.5/x", "http://[::1]/", "http://169.254.169.254/latest", "file:///etc/passwd"]) {
    await assert.rejects(() => assertPublicUrl(u), u);
  }
});
