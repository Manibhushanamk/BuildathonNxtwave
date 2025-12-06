const fs = require("fs");
const path = require("path");

const buildDir = path.join(__dirname, ".next");

if (fs.existsSync(buildDir)) {
  console.log("Build directory exists.");
  const stats = fs.statSync(buildDir);
  console.log(`Build time: ${stats.mtime}`);
  // Check if it's recent (within last 5 mins)
  const isRecent = Date.now() - stats.mtimeMs < 5 * 60 * 1000;
  if (isRecent) {
    console.log("Build SUCCESS: Recent build detected.");
  } else {
    console.log("Build WARNING: Build directory exists but is old.");
  }
} else {
  console.log("Build FAILED: .next directory not found.");
}
