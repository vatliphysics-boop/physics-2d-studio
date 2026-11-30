/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
Config.setConcurrency(6);
Config.setChromiumFlags({
  "no-sandbox": true,
});

// Đặt bản sao Chrome Headless Shell của Remotion ở đường dẫn ASCII để tránh lỗi nạp icudtl.dat trên thư mục macOS NFD có dấu tiếng Việt
const asciiHeadlessShell = path.join(
  os.homedir(),
  ".local",
  "share",
  "remotion-headless-shell",
  "chrome-headless-shell-mac-arm64",
  "chrome-headless-shell",
);
if (fs.existsSync(asciiHeadlessShell)) {
  Config.setBrowserExecutable(asciiHeadlessShell);
}
