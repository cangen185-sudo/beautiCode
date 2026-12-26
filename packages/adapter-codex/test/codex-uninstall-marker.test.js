import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import * as cli from "../../../integrations/codex-desktop/cli.js";
import { getHostStatus } from "../../beauticode-desktop/src/index.mjs";

const entrypoint = "codex-watchdog.mjs";
const source = new URL("../../../integrations/codex-desktop/codex-watchdog.mjs", import.meta.url);
const older = "// previously installed watchdog\n";
const pointer = {
  schema: "beauticode.runtime/v1", host: "codex-plugin",
  version: "v-1798000000000-1234-1234abcd", entrypoint,
};

async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "bc-codex-marker-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const home = path.join(root, "beautiCode", pointer.host);
  const active = path.join(home, "versions", pointer.version);
  const marker = path.join(home, entrypoint);
  const receipt = path.join(active, ".beauticode-owned-runtime.json");
  const current = path.join(home, "current.json");
  await fs.mkdir(active, { recursive: true });
  await fs.writeFile(receipt, JSON.stringify(pointer));
  await fs.writeFile(current, JSON.stringify(pointer));
  await fs.writeFile(path.join(active, entrypoint), older);
  await fs.writeFile(marker, older);
  const installed = () => getHostStatus("codex", {
    platform: "win32", home: root, env: { LOCALAPPDATA: root },
  }).installed;
  return { home, marker, active, receipt, current, installed };
}

test("retiring the Codex marker clears installed status without deleting the runtime", async t => {
  const { home, marker, active, installed } = await fixture(t);
  await fs.copyFile(source, marker);
  assert.equal(installed(), true);
  assert.equal(await cli.retireCodexWatchdogMarker(home), true);
  assert.equal(installed(), false);
  assert.equal(await cli.retireCodexWatchdogMarker(home), false);
  assert.equal(await fs.readFile(path.join(active, entrypoint), "utf8"), older);
});

test("a newer CLI recognizes the previous watchdog only through its owned active runtime", async t => {
  const { home, marker, current, receipt, active, installed } = await fixture(t);
  assert.equal(installed(), true);
  for (const bad of ["{", "null", ...[
    { version: "../outside" }, { host: "cursor" }, { schema: "unknown" }, { entrypoint: "other" },
  ].map(fields => JSON.stringify({ ...pointer, ...fields }))]) {
    await fs.writeFile(current, bad);
    assert.equal(await cli.retireCodexWatchdogMarker(home), false);
    assert.equal(await fs.readFile(marker, "utf8"), older);
  }
  await fs.writeFile(current, JSON.stringify(pointer));
  await fs.writeFile(receipt, JSON.stringify({ ...pointer, version: "other" }));
  assert.equal(await cli.retireCodexWatchdogMarker(home), false);
  await fs.writeFile(receipt, JSON.stringify(pointer));
  await fs.writeFile(marker, "// user changes\n");
  assert.equal(await cli.retireCodexWatchdogMarker(home), false);
  await fs.writeFile(marker, older);
  assert.equal(await cli.retireCodexWatchdogMarker(home), true);
  assert.equal(installed(), false);
  assert.equal(await fs.readFile(path.join(active, entrypoint), "utf8"), older);
});

test("Codex uninstall retains linked markers and rejects redirected runtime directories", async t => {
  const { home, marker, active } = await fixture(t);
  const alias = path.join(home, "alias");
  await fs.link(marker, alias);
  assert.equal(await cli.retireCodexWatchdogMarker(home), false);
  await fs.unlink(alias);
  const moved = path.join(home, "independent");
  await fs.rename(active, moved);
  await fs.symlink(moved, active, process.platform === "win32" ? "junction" : "dir");
  assert.equal(await cli.retireCodexWatchdogMarker(home), false);
  assert.equal(await fs.readFile(marker, "utf8"), older);
  await fs.unlink(active);
});
