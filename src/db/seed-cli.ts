import { ensureSeeded } from "./seed";

async function main() {
  await ensureSeeded();
  console.log("Database seed check complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to seed database:", err);
  process.exit(1);
});
