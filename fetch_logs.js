const { execSync } = require("child_process");

try {
  console.log("Fetching latest deployment logs...\n");
  const logs = execSync("vercel logs --all", { timeout: 30000 }).toString();
  console.log(logs);
} catch (e) {
  console.error("Error fetching logs:", e.message);
  if (e.stdout) console.log(e.stdout.toString());
  if (e.stderr) console.error(e.stderr.toString());
}
