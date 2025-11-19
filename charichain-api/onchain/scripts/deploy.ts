import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const F = await ethers.getContractFactory("DonationRegistry");
  const c = await F.deploy();
  await c.waitForDeployment();
  const addr = await c.getAddress();

  console.log("DonationRegistry deployed at:", addr);

  // simpan address ke file & .env
  const outPath = path.join(__dirname, "../deployed.json");
  fs.writeFileSync(outPath, JSON.stringify({ address: addr }, null, 2));

  // OPTIONAL: update .env otomatis (kalau mau manual, boleh skip)
  const envPath = path.join(__dirname, "../../.env");
  try {
    const prev = fs.readFileSync(envPath, "utf8");
    const next = prev.replace(
      /CONTRACT_ADDRESS=.*/g,
      `CONTRACT_ADDRESS=${addr}`
    );
    fs.writeFileSync(envPath, next, "utf8");
  } catch {}
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
