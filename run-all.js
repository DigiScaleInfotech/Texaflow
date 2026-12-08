const { spawn } = require("child_process");
const path = require("path");

console.log("\x1b[36m%s\x1b[0m", "========================================");
console.log("\x1b[36m%s\x1b[0m", "   Starting TexaLive (Backend + Frontend)");
console.log("\x1b[36m%s\x1b[0m", "   Backend:  http://localhost:9000");
console.log("\x1b[36m%s\x1b[0m", "   Frontend: http://localhost:3000");
console.log("\x1b[36m%s\x1b[0m", "========================================");

const backend = spawn("npm", ["run", "dev"], {
  cwd: path.join(__dirname, "backend"),
  shell: true,
  stdio: "inherit",
});

const frontend = spawn("npm", ["run", "dev"], {
  cwd: path.join(__dirname, "frontend"),
  shell: true,
  stdio: "inherit",
});

function cleanup() {
  console.log("\n\x1b[33m%s\x1b[0m", "Stopping TexaLive services...");
  if (backend.pid) backend.kill("SIGTERM");
  if (frontend.pid) frontend.kill("SIGTERM");
  process.exit(0);
}

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
