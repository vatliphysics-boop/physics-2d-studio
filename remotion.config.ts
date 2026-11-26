import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// Safe parallel concurrency on 6-core / 8GB RAM Mac while Bài 21 may run concurrently
Config.setConcurrency(2);
Config.setStudioPort(3022);
Config.setChromiumFlags({
  "no-sandbox": true,
});

// Dedicated ASCII headless-shell path for Bài 22 to avoid macOS NFD Vietnamese path issues with icudtl.dat
const bai22HeadlessShell = path.join(
  os.homedir(),
  ".local",
  "share",
  "remotion-headless-shell-bai22",
  "chrome-headless-shell-mac-arm64",
  "chrome-headless-shell",
);
const sharedHeadlessShell = path.join(
  os.homedir(),
  ".local",
  "share",
  "remotion-headless-shell",
  "chrome-headless-shell-mac-arm64",
  "chrome-headless-shell",
);
if (fs.existsSync(bai22HeadlessShell)) {
  Config.setBrowserExecutable(bai22HeadlessShell);
} else if (fs.existsSync(sharedHeadlessShell)) {
  Config.setBrowserExecutable(sharedHeadlessShell);
}
