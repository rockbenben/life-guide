import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { linuxLoginItem, retargetLinuxLoginItem } from "./linux-login-item.mjs";

function fixture(t) {
  const home = mkdtempSync(join(tmpdir(), "life-guide-autostart-"));
  t.after(() => rmSync(home, { force: true, recursive: true }));
  return { home, appImage: "", appDir: "", executable: "/opt/生活指南/life-guide" };
}

test("AppImage uses the original file and round-trips the XDG desktop entry", (t) => {
  const options = fixture(t);
  const configHome = join(options.home, "custom");
  const appImage = '/home/user/生活指南 100% $测试"版.AppImage';
  const login = linuxLoginItem({ ...options, appImage, appDir: "/tmp/.mount_life", configHome });
  const file = join(configHome, "autostart", "top.045.life-guide.desktop");
  assert.equal(login.read(), false);
  login.write(true);
  const desktop = readFileSync(file, "utf8");
  assert.ok(desktop.includes('Exec="/home/user/生活指南 100%% \\\\$测试\\\\"版.AppImage" --hidden\n'));
  assert.equal(login.read(), true);
  writeFileSync(file, desktop + "Hidden=true\n");
  assert.equal(login.read(), false);
  const moved = linuxLoginItem({ ...options, appImage: "/home/user/Moved.AppImage", configHome });
  assert.equal(moved.read(), false);
  moved.write(true);
  assert.equal(moved.read(), true);
  assert.equal(login.read(), false);
  moved.write(false);
  moved.write(false);
  assert.equal(moved.read(), false);
  assert.throws(() => readFileSync(file), { code: "ENOENT" });
});

test("DEB/RPM use the installed executable with the default XDG configuration directory", (t) => {
  const options = fixture(t);
  const login = linuxLoginItem({ ...options, configHome: "relative" });
  login.write(true);
  const file = join(options.home, ".config", "autostart", "top.045.life-guide.desktop");
  assert.ok(readFileSync(file, "utf8").includes('Exec="/opt/生活指南/life-guide" --hidden\n'));
  assert.equal(login.read(), true);
});

test("invalid paths and AppImage mount paths cannot be registered", (t) => {
  const options = fixture(t);
  assert.equal(linuxLoginItem({ ...options, appImage: "relative.AppImage" }), null);
  assert.equal(linuxLoginItem({ ...options, appImage: "/tmp/bad\nname.AppImage" }), null);
  assert.equal(linuxLoginItem({ ...options, appDir: "/tmp/.mount_life" }), null);
});

test("an AppImage upgrade moves an enabled login item and leaves a disabled item off", (t) => {
  const options = { ...fixture(t), appImage: "/home/user/LifeGuide-0.6.0.AppImage" };
  const destination = "/home/user/LifeGuide-0.6.1.AppImage";
  const previous = linuxLoginItem(options);
  const next = linuxLoginItem({ ...options, appImage: destination });
  retargetLinuxLoginItem(destination, options);
  assert.equal(next.read(), false);
  previous.write(true);
  retargetLinuxLoginItem(destination, options);
  assert.equal(previous.read(), false);
  assert.equal(next.read(), true);
});
