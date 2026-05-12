import { createAccount, createClient } from "genlayer-js";
import { localnet, studionet, testnetAsimov } from "genlayer-js/chains";
import { TransactionStatus } from "genlayer-js/types";

const chains = {
  simulator: localnet,
  localnet,
  studionet,
  testnetAsimov
};

export async function submitFinalProofToGenLayer(input: {
  finalCountsHash: string;
  winningOptionsHash: string;
  leaderboardHash: string;
}) {
  const address = process.env.GENLAYER_CONTRACT_ADDRESS;
  if (!address) {
    return {
      skipped: true,
      txHash: "",
      message: "GENLAYER_CONTRACT_ADDRESS is empty, so final proof was saved locally only."
    };
  }

  const network = (process.env.GENLAYER_NETWORK || "simulator") as keyof typeof chains;
  const client = createClient({
    chain: chains[network] || localnet,
    account: createAccount()
  });

  const txHash = await client.writeContract({
    address: address as `0x${string}`,
    functionName: "finalize_results",
    args: [
      input.finalCountsHash,
      input.winningOptionsHash,
      input.leaderboardHash,
      Math.floor(Date.now() / 1000)
    ],
    value: BigInt(0)
  });

  await client.waitForTransactionReceipt({
    hash: txHash,
    status: TransactionStatus.FINALIZED,
    interval: 5000,
    retries: 30
  });

  return { skipped: false, txHash, message: "Final proof submitted to GenLayer." };
}
