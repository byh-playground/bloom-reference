// node labs/game-feel/sync-gamekit.mjs --check
// node labs/game-feel/sync-gamekit.mjs <GameKit source directory> <tagged distribution directory>
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const names = [
  "motion",
  "constraints",
  "kinematics",
  "procedural-motion",
  "steering",
  "input",
  "soft-body",
];
const html = new URL("../game-feel.html", import.meta.url);
const lockPath = new URL("./gamekit.lock.json", import.meta.url);
const [source, distribution] = process.argv.slice(2);
const page = await readFile(html, "utf8");
const marker = /<!-- gamekit:begin -->[\s\S]*?<!-- gamekit:end -->/;
assert.equal(page.match(new RegExp(marker, "g"))?.length, 1);
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
function render(map, modules) {
  return [
    "<!-- gamekit:begin -->",
    '<script type="importmap">' + JSON.stringify(map) + "</script>",
    '<script type="application/json" id="gamekit">' +
      JSON.stringify(modules) +
      "</script>",
    "<!-- gamekit:end -->",
  ].join("\n");
}
if (source === "--check") {
  const lock = JSON.parse(await readFile(lockPath, "utf8"));
  assert.match(lock.version, /^\d+\.\d+\.\d+$/);
  assert.equal(lock.tag, lock.version);
  assert.deepEqual(Object.keys(lock.modules), names);
  const payload = JSON.parse(
    page.split('id="gamekit">')[1].split("</script>")[0],
  );
  assert.equal(payload.length, names.length);
  const imports = {};
  for (const [i, name] of names.entries()) {
    const url = lock.modules[name];
    assert.ok(url.endsWith("@" + lock.tag + "/" + name + ".js"));
    imports["@gamekit/" + name] = url;
    assert.equal(
      hash(Buffer.from(payload[i], "base64")),
      lock.sha256[name],
      name,
    );
  }
  assert.equal(page.match(marker)[0], render({ imports }, payload));
  console.log("GameKit", lock.version, names.length, "modules OK");
} else {
  assert.ok(
    source && distribution,
    "Specify GameKit checkout and tagged distribution, or --check",
  );
  const load = (path) => import(pathToFileURL(resolve(source, path)).href);
  const { lockFile, importMap } = await load("project/gamekit-pin.mjs");
  const { VERSION } = await load("modules/_rollback-shared/version.js");
  const lock = lockFile(VERSION, names);
  lock.sha256 = {};
  const manifest = JSON.parse(
    await readFile(resolve(distribution, "manifest.json"), "utf8"),
  );
  const payload = [];
  for (const name of names) {
    const file = name + ".js",
      bytes = await readFile(resolve(distribution, file));
    const digest = hash(bytes);
    assert.equal(
      digest,
      manifest.modules.find((entry) => entry.file === file)?.sha256,
      file,
    );
    lock.sha256[name] = digest;
    payload.push(bytes.toString("base64"));
  }
  await writeFile(lockPath, JSON.stringify(lock, null, 2) + "\n");
  await writeFile(
    html,
    page.replace(marker, () => render(importMap(VERSION, names), payload)),
  );
}
