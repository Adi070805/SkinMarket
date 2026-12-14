
import { useState, useEffect } from "react";
import { BrowserProvider, Contract, formatEther } from "ethers";

import {
  MARKETPLACE_ADDRESS,
  MARKETPLACE_ABI
} from "./contracts";

function WithdrawFunds({ account, refreshVersion, onChanged }) {

  const [result, setResult] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const requestKey = `${account}:${refreshVersion}`;

  useEffect(() => {

    if (!account || !window.ethereum) return;

    let cancelled = false;

    async function loadFunds() {

      try {

        const provider = new BrowserProvider(window.ethereum);
        const network = await provider.getNetwork();

        if (network.chainId !== 31337n) {
          throw new Error("Switch to Anvil Local.");
        }

        const market = new Contract(
          MARKETPLACE_ADDRESS,
          MARKETPLACE_ABI,
          provider
        );

        const amount = await market.pendingWithdrawals(account);

        if (!cancelled) {
          setResult({
            key: requestKey,
            amount: amount,
            error: ""
          });
        }

      } catch (err) {

        if (!cancelled) {
          setResult({
            key: requestKey,
            amount: 0n,
            error: err.shortMessage || err.message
          });
        }
      }
    }

    loadFunds();

    return () => {
      cancelled = true;
    };

  }, [account, requestKey]);

  async function withdraw() {

    setWithdrawing(true);
    setError("");
    setStatus("");

    try {

      if (!account || !window.ethereum) {
        throw new Error("Connect your wallet first.");
      }

      const provider = new BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();

      if (network.chainId !== 31337n) {
        throw new Error("Switch to Anvil Local.");
      }

      const signer = await provider.getSigner(account);

      const market = new Contract(
        MARKETPLACE_ADDRESS,
        MARKETPLACE_ABI,
        signer
      );

      const available = await market.pendingWithdrawals(account);

      if (available === 0n) {
        throw new Error("No funds available.");
      }

      const gasEstimate = await market.withdrawFunds.estimateGas();

      setStatus(
        `Confirm withdrawal. Estimated gas: ${gasEstimate}`
      );

      const tx = await market.withdrawFunds({
        gasLimit: gasEstimate * 120n / 100n
      });

      setStatus("Withdrawal pending...");

      const receipt = await tx.wait();

      setStatus(
        `Funds withdrawn successfully! Gas used: ${receipt.gasUsed}`
      );

      await onChanged();

    } catch (err) {

      setStatus("");
      setError(err.shortMessage || err.message);

    } finally {

      setWithdrawing(false);
    }
  }

  const loading = result?.key !== requestKey;
  const amount = loading ? 0n : result.amount;
  const loadError = loading ? "" : result.error;

  return (
    <section className="marketplace" id="funds">

      <h2>My Earnings</h2>

      <div className="earnings-panel">

        <div>
          <p>Available for withdrawal</p>

          <h3>
            {!account
              ? "-- ETH"
              : loading
                ? "Loading..."
                : loadError
                  ? "-- ETH"
                  : `${formatEther(amount)} ETH`}
          </h3>

          <small>
            Earnings from your marketplace sales.
          </small>
        </div>

        <button
          onClick={withdraw}
          disabled={
            !account ||
            loading ||
            !!loadError ||
            amount === 0n ||
            withdrawing
          }
        >
          {withdrawing
            ? "Processing..."
            : "Withdraw Funds"}
        </button>

      </div>

      {status && (
        <div className="transaction-status">{status}</div>
      )}

      {(error || loadError) && (
        <div className="error">{error || loadError}</div>
      )}

    </section>
  );
}

export default WithdrawFunds;
