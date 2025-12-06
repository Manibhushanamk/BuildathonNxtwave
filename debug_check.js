const fs = require("fs");
const { execSync } = require("child_process");
const path = require("path");

const logFile = path.join(__dirname, "node_debug_log.txt");
// Clear file first
fs.writeFileSync(logFile, "");
const log = (msg) => fs.appendFileSync(logFile, msg + "\n");

log("Starting Node Debug");
log(`CWD: ${process.cwd()}`);

try {
  log("Checking Vercel version...");
  const version = execSync("vercel --version", { timeout: 10000 }).toString();
  log(`Vercel Version: ${version.trim()}`);
} catch (e) {
  log(`Error checking version: ${e.message}`);
}

try {
  log("Checking Login...");
  const whoami = execSync("vercel whoami", { timeout: 10000 }).toString();
  log(`Whoami: ${whoami.trim()}`);
} catch (e) {
  log(`Error checking whoami: ${e.message}`);
  if (e.stderr) log(`Stderr: ${e.stderr.toString()}`);
}

try {
  log("Attempting Deployment...");
  // increasing timeout for deployment
  const deploy = execSync("vercel --prod --yes", {
    timeout: 60000,
    stdio: "pipe",
  }).toString();
  log(`Deploy Output: ${deploy}`);
} catch (e) {
  log(`Error deploying: ${e.message}`);
  if (e.stdout) log(`Stdout: ${e.stdout.toString()}`);
  if (e.stderr) log(`Stderr: ${e.stderr.toString()}`);
}
