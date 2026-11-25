import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, posix } from "node:path";

export function linuxLoginItem({
  appImage = process.env.APPIMAGE,
  appDir = process.env.APPDIR,
  executable = process.execPath,
  configHome = process.env.XDG_CONFIG_HOME,
  home = homedir(),
} = {}) {
  // AppImage runs from a temporary mount. DEB and RPM have a stable installed executable.
  const target = appImage || (appDir ? "" : executable);
  if (!posix.isAbsolute(target) || /[\u0000-\u001f\u007f]/u.test(target)) return null;
  const root = configHome && isAbsolute(configHome) ? configHome : join(home, ".config");
  const file = join(root, "autostart", "top.045.life-guide.desktop");
  // Exec argument quoting is applied after Desktop Entry string unescaping.
  const quoted = target.replace(/%/g, "%%").replace(/["`$\\]/g, (c) => `\\${c}`).replace(/\\/g, "\\\\");
  const exec = `Exec="${quoted}" --hidden`;

  return {
    read() {
      try {
        const lines = readFileSync(file, "utf8").split(/\r?\n/);
        return lines.includes(exec) && !lines.some((line) => /^(Hidden=true|X-GNOME-Autostart-enabled=false)\s*$/.test(line));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
        return false;
      }
    },
    write(enabled) {
      if (!enabled) {
        rmSync(file, { force: true });
        return;
      }
      mkdirSync(dirname(file), { recursive: true });
      const temporary = `${file}.${randomUUID()}.tmp`;
      try {
        writeFileSync(temporary, `[Desktop Entry]\nType=Application\nName=生活指南\n${exec}\n`, { flag: "wx" });
        renameSync(temporary, file);
      } finally {
        rmSync(temporary, { force: true });
      }
    },
  };
}

export function retargetLinuxLoginItem(destination, options = {}) {
  const current = linuxLoginItem(options);
  const next = linuxLoginItem({ ...options, appImage: destination });
  if (current?.read() && next) next.write(true);
}
