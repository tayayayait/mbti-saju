#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

function readTextIfExists(filePath) {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch (err) {
    if (err && err.code === "ENOENT") return null;
    throw err;
  }
}

function parseEnvFile(content) {
  const out = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) continue;

    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();

    // Strip wrapping quotes: KEY="value" or KEY='value'
    if (
      (value.startsWith("\"") && value.endsWith("\"")) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    out[key] = value;
  }
  return out;
}

function loadEnvFileIfExists(relPath) {
  const absPath = path.resolve(process.cwd(), relPath);
  const content = readTextIfExists(absPath);
  if (content == null) return;

  const parsed = parseEnvFile(content);
  for (const [k, v] of Object.entries(parsed)) {
    if (process.env[k] == null) process.env[k] = v;
  }
}

function isEnabled(value) {
  if (!value) return false;
  return ["1", "true", "yes", "on"].includes(String(value).trim().toLowerCase());
}

function getProjectRef() {
  if (process.env.SUPABASE_PROJECT_REF) return process.env.SUPABASE_PROJECT_REF;

  const supabaseConfig = readTextIfExists(path.resolve("supabase", "config.toml"));
  if (supabaseConfig) {
    const m = supabaseConfig.match(/^\s*project_id\s*=\s*"([^"]+)"\s*$/m);
    if (m?.[1]) return m[1];
  }

  const envText = readTextIfExists(path.resolve(".env"));
  if (envText) {
    const parsed = parseEnvFile(envText);
    if (parsed.VITE_SUPABASE_PROJECT_ID) return parsed.VITE_SUPABASE_PROJECT_ID;
  }

  return null;
}

function listLocalFunctions() {
  const base = path.resolve("supabase", "functions");
  if (!fs.existsSync(base)) return [];
  return fs
    .readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((name) => !name.startsWith("_"));
}

function runSupabase(args, { captureStdout = false } = {}) {
  const fullArgs = ["-y", "supabase@latest", ...args];

  // On Windows, executing `*.cmd` directly can be flaky in some environments.
  // Use cmd.exe to ensure consistent behavior.
  const isWin = process.platform === "win32";
  const cmd = isWin ? "cmd.exe" : "npx";
  const cmdArgs = isWin ? ["/d", "/s", "/c", "npx", ...fullArgs] : fullArgs;

  if (captureStdout) {
    return execFileSync(cmd, cmdArgs, { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
  }
  execFileSync(cmd, cmdArgs, { stdio: "inherit" });
  return null;
}

function buildDbUrlFromPooler(password) {
  const poolerUrlPath = path.resolve("supabase", ".temp", "pooler-url");
  const poolerUrl = readTextIfExists(poolerUrlPath)?.trim();
  if (!poolerUrl) return null;

  // pooler-url is typically: postgresql://user@host:port/db
  if (poolerUrl.includes("://") && poolerUrl.includes("@") && !poolerUrl.includes(":@")) {
    const escaped = encodeURIComponent(password);
    return poolerUrl.replace(/^(postgresql:\/\/[^@/]+)@/i, `$1:${escaped}@`);
  }

  return null;
}

function main() {
  // Load secrets from a gitignored file if present.
  // Recommended: create .env.supabase.local with:
  // - SUPABASE_AUTOSYNC=1
  // - SUPABASE_ACCESS_TOKEN=...
  // - SUPABASE_DB_PASSWORD=...
  loadEnvFileIfExists(".env.supabase.local");

  if (!isEnabled(process.env.SUPABASE_AUTOSYNC)) {
    console.log(
      "[supabase_sync] SUPABASE_AUTOSYNC is not enabled; skipping remote sync.\n" +
        "Set SUPABASE_AUTOSYNC=1 (and credentials) in .env.supabase.local to enable."
    );
    process.exit(0);
  }

  const projectRef = getProjectRef();
  if (!projectRef) {
    console.error(
      "[supabase_sync] Could not determine Supabase project ref.\n" +
        "Set SUPABASE_PROJECT_REF, or ensure supabase/config.toml has project_id, or .env has VITE_SUPABASE_PROJECT_ID."
    );
    process.exit(2);
  }

  const functions = listLocalFunctions();

  // If a token is provided, log in non-interactively for consistent automation.
  if (process.env.SUPABASE_ACCESS_TOKEN) {
    runSupabase(["login", "--token", process.env.SUPABASE_ACCESS_TOKEN, "--no-browser", "--yes"]);
  }

  if (functions.length) {
    for (const fn of functions) {
      runSupabase(["functions", "deploy", fn, "--project-ref", projectRef, "--use-api", "--yes"]);
    }
  }

  const dbPassword = process.env.SUPABASE_DB_PASSWORD;
  if (!dbPassword) {
    console.log("[supabase_sync] SUPABASE_DB_PASSWORD not set; skipping db push and type generation.");
    return;
  }

  runSupabase(["db", "push", "--password", dbPassword, "--yes"]);

  const typesPath = path.resolve("src", "integrations", "supabase", "types.ts");
  if (!fs.existsSync(typesPath)) return;

  const dbUrl = buildDbUrlFromPooler(dbPassword);
  if (!dbUrl) {
    console.log(
      "[supabase_sync] Could not build db url from supabase/.temp/pooler-url; skipping type generation.\n" +
        "You can still generate types with: npx -y supabase@latest gen types --linked > src/integrations/supabase/types.ts"
    );
    return;
  }

  const types = runSupabase(
    ["gen", "types", "--lang", "typescript", "--db-url", dbUrl, "--schema", "public", "--yes"],
    { captureStdout: true }
  );
  fs.writeFileSync(typesPath, types, "utf8");
}

try {
  main();
} catch (err) {
  console.error("[supabase_sync] Failed:", err?.message ?? String(err));
  process.exit(1);
}
