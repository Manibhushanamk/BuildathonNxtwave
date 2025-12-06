const fs = require("fs");
const { exec } = require("child_process");

console.log("Starting file watcher...");

let debounceTimer;
const debounceDelay = 5000; // 5 seconds to batch changes

const ignoreDirs = [".git", ".next", "node_modules", ".vercel"];

fs.watch("./", { recursive: true }, (eventType, filename) => {
  if (filename) {
    // Check if file is in ignored directory
    const isIgnored = ignoreDirs.some(
      (dir) =>
        filename.startsWith(dir) ||
        filename.includes(`\\${dir}\\`) ||
        filename.includes(`/${dir}/`)
    );

    if (!isIgnored) {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        console.log(`Change detected in ${filename}. Redeploying...`);
        exec("vercel --prod --yes", (error, stdout, stderr) => {
          if (error) {
            console.error(`Deployment error: ${error.message}`);
            return;
          }
          console.log("🔁 Redeployed due to code update.");
        });
      }, debounceDelay);
    }
  }
});
