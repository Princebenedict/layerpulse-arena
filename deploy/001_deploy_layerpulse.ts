import fs from "node:fs";
import path from "node:path";
import type { GenLayerClient, TransactionHash } from "genlayer-js/types";

export default async function main(client: GenLayerClient<any>) {
  const contractPath = path.join(process.cwd(), "contracts", "layerpulse_arena.py");
  const code = fs.readFileSync(contractPath, "utf8");

  const tx = await client.deployContract({
    code,
    args: ["LayerPulse Arena", 1, "replace-with-question-set-hash"]
  });

  const receipt = await client.waitForTransactionReceipt({
    hash: tx as TransactionHash,
    retries: 200,
    interval: 5000
  });

  console.log("LayerPulse Arena deployment receipt:");
  console.log(JSON.stringify(receipt, null, 2));
}
