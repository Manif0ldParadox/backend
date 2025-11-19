import { ethers } from "ethers";
import * as dotenv from "dotenv";
dotenv.config();

export function getOnchain() {
  const rpc = process.env.AMOY_RPC_URL!;
  const pk = process.env.WALLET_PRIVATE_KEY!;
  const ca = process.env.CONTRACT_ADDRESS!;

  const provider = new ethers.JsonRpcProvider(rpc);
  const wallet = new ethers.Wallet(pk, provider);

  // ABI minimal sesuai fungsi Solidity kamu
  const abi = [
    "function recordDonation(address _donor,uint256 _campaignId,uint256 _amount,string _txRef) public returns (uint256)",
  ];

  const contract = new ethers.Contract(ca, abi, wallet);
  return { provider, wallet, contract };
}
 