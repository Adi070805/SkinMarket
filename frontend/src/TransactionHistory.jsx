
import { useState, useEffect } from "react";
import { BrowserProvider, Contract, formatEther } from "ethers";

import {
  NFT_ADDRESS,
  NFT_ABI,
  MARKETPLACE_ADDRESS,
  MARKETPLACE_ABI
} from "./contracts";

function TransactionHistory({ account, refreshVersion }) {

  const [result, setResult] = useState(null);

  const requestKey = `${account}:${refreshVersion}`;

  useEffect(() => {

    if (!account || !window.ethereum) return;

    let cancelled = false;

    async function loadHistory() {

      try {

        const provider = new BrowserProvider(window.ethereum);
        const network = await provider.getNetwork();

        if (network.chainId !== 31337n) {
          throw new Error("Switch to Anvil Local.");
        }

        const nft = new Contract(
          NFT_ADDRESS,
          NFT_ABI,
          provider
        );

        const market = new Contract(
          MARKETPLACE_ADDRESS,
          MARKETPLACE_ABI,
          provider
        );

        const [
          minted,
          listed,
          sold,
          cancelledListings,
          withdrawn
        ] = await Promise.all([
          nft.queryFilter("SkinMinted", 0, "latest"),
          market.queryFilter("SkinListed", 0, "latest"),
          market.queryFilter("SkinSold", 0, "latest"),
          market.queryFilter("ListingCancelled", 0, "latest"),
          market.queryFilter("FundsWithdrawn", 0, "latest")
        ]);

        const events = [

          ...minted.map(log => ({
            log,
            type: "NFT Created",
            details: `${log.args.name} - Token #${log.args.tokenId}`,
            address: log.args.creator,
            amount: "-"
          })),

          ...listed.map(log => ({
            log,
            type: "Skin Listed",
            details: `Token #${log.args.tokenId}`,
            address: log.args.seller,
            amount: `${formatEther(log.args.price)} ETH`
          })),

          ...sold.map(log => ({
            log,
            type: "Skin Sold",
            details: `Token #${log.args.tokenId}`,
            address: `${log.args.seller} → ${log.args.buyer}`,
            amount: `${formatEther(log.args.price)} ETH`
          })),

          ...cancelledListings.map(log => ({
            log,
            type: "Listing Cancelled",
            details: `Token #${log.args.tokenId}`,
            address: log.args.seller,
            amount: "-"
          })),

          ...withdrawn.map(log => ({
            log,
            type: "Funds Withdrawn",
            details: "Marketplace earnings",
            address: log.args.user,
            amount: `${formatEther(log.args.amount)} ETH`
          }))
        ];

        events.sort((a, b) =>
          b.log.blockNumber - a.log.blockNumber ||
          b.log.index - a.log.index
        );

        if (!cancelled) {
          setResult({
            key: requestKey,
            events,
            error: ""
          });
        }

      } catch (err) {

        if (!cancelled) {
          setResult({
            key: requestKey,
            events: [],
            error: err.shortMessage || err.message
          });
        }
      }
    }

    loadHistory();

    return () => {
      cancelled = true;
    };

  }, [account, requestKey]);

  const loading = result?.key !== requestKey;
  const events = loading ? [] : result.events;
  const error = loading ? "" : result.error;

  return (
    <section className="marketplace" id="history">

      <h2>Transaction History ({events.length})</h2>

      <p className="history-description">
        Marketplace activity recorded directly on the blockchain.
      </p>

      {!account ? (
        <div className="empty-state">
          Connect your wallet to view transaction history.
        </div>

      ) : loading ? (
        <div className="empty-state">
          Loading blockchain events...
        </div>

      ) : error ? (
        <div className="error">{error}</div>

      ) : events.length === 0 ? (
        <div className="empty-state">
          No transactions recorded yet.
        </div>

      ) : (
        <div className="history-wrapper">

          <table className="history-table">

            <thead>
              <tr>
                <th>Action</th>
                <th>Details</th>
                <th>Amount</th>
                <th>Block</th>
                <th>Address</th>
                <th>Transaction</th>
              </tr>
            </thead>

            <tbody>

              {events.map(event => (

                <tr key={`${event.log.transactionHash}:${event.log.index}`}>

                  <td>
                    <span className="history-type">
                      {event.type}
                    </span>
                  </td>

                  <td>{event.details}</td>

                  <td>{event.amount}</td>

                  <td>#{event.log.blockNumber}</td>

                  <td className="history-address">
                    {event.address}
                  </td>

                  <td className="history-address"
                      title={event.log.transactionHash}>

                    {event.log.transactionHash.slice(0, 10)}
                    ...
                    {event.log.transactionHash.slice(-6)}

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      )}

    </section>
  );
}

export default TransactionHistory;
