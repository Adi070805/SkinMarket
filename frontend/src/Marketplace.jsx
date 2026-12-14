
import SkinPreview from "./SkinPreview";
import { useState, useEffect } from "react";
import { BrowserProvider, Contract, formatEther } from "ethers";

import {
  NFT_ADDRESS,
  NFT_ABI,
  MARKETPLACE_ADDRESS,
  MARKETPLACE_ABI,
  RARITIES
} from "./contracts";

const RARITY_COLORS = [
  "#94a3b8",
  "#4ade80",
  "#60a5fa",
  "#c084fc",
  "#fbbf24"
];

function Marketplace({ account, refreshVersion, onChanged }) {

  const [result, setResult] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
const [rarityFilter, setRarityFilter] = useState("all");
const [sortBy, setSortBy] = useState("newest");

  const requestKey = `${account}:${refreshVersion}`;

  useEffect(() => {

    if (!account || !window.ethereum) return;

    let cancelled = false;

    async function loadMarketplace() {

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

        const nextTokenId = await nft.nextTokenId();
        const availableSkins = [];

        for (let id = 1n; id < nextTokenId; id++) {

          const listing = await market.listings(id);

          if (listing.active) {

            const skin = await nft.getSkin(id);

            availableSkins.push({
              id: id.toString(),
              name: skin.name,
              weapon: skin.weapon,
              rarity: Number(skin.rarity),
              seller: listing.seller,
              price: listing.price
            });
          }
        }

        if (!cancelled) {
          setResult({
            key: requestKey,
            skins: availableSkins,
            error: ""
          });
        }

      } catch (err) {

        if (!cancelled) {
          setResult({
            key: requestKey,
            skins: [],
            error: err.shortMessage || err.message
          });
        }
      }
    }

    loadMarketplace();

    return () => {
      cancelled = true;
    };

  }, [account, requestKey]);

  async function executeTransaction(skin, action) {

    setProcessing(true);
    setStatus("");
    setError("");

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

      const listing = await market.listings(skin.id);

      if (!listing.active) {
        throw new Error("This skin is no longer available.");
      }

      let tx;
      let gasEstimate;

      if (action === "buy") {

        if (listing.price !== skin.price) {
          throw new Error("Price changed. Refresh and try again.");
        }

        gasEstimate = await market.buySkin.estimateGas(
          skin.id,
          { value: skin.price }
        );

        setStatus(
          `Confirm purchase in MetaMask. Estimated gas: ${gasEstimate}`
        );

        tx = await market.buySkin(
          skin.id,
          {
            value: skin.price,
            gasLimit: gasEstimate * 120n / 100n
          }
        );

      } else {

        gasEstimate = await market.cancelListing.estimateGas(
          skin.id
        );

        setStatus(
          `Confirm cancellation. Estimated gas: ${gasEstimate}`
        );

        tx = await market.cancelListing(
          skin.id,
          { gasLimit: gasEstimate * 120n / 100n }
        );
      }

      setStatus("Transaction pending...");

      const receipt = await tx.wait();

      const message = action === "buy"
        ? "Skin purchased successfully!"
        : "Listing cancelled successfully!";

      setStatus(
        `${message} Gas used: ${receipt.gasUsed}`
      );

    } catch (err) {

      setStatus("");
      setError(err.shortMessage || err.message);

    } finally {

      setProcessing(false);
      await onChanged();
    }
  }

  const loading = result?.key !== requestKey;
  const skins = loading ? [] : result.skins;
  const loadError = loading ? "" : result.error;
  const filteredSkins = skins
  .filter(skin => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      skin.name.toLowerCase().includes(query) ||
      skin.weapon.toLowerCase().includes(query);

    const matchesRarity =
      rarityFilter === "all" ||
      skin.rarity === Number(rarityFilter);

    return matchesSearch && matchesRarity;
  })
  .sort((a, b) => {
    if (sortBy === "price-low") {
      return a.price < b.price ? -1 : a.price > b.price ? 1 : 0;
    }

    if (sortBy === "price-high") {
      return a.price > b.price ? -1 : a.price < b.price ? 1 : 0;
    }

    return BigInt(a.id) > BigInt(b.id)
      ? -1
      : BigInt(a.id) < BigInt(b.id) ? 1 : 0;
  });

  return (
    <section className="marketplace" id="marketplace">

      <h2>Explore Marketplace ({skins.length})</h2>

<div className="market-filters">

  <input
    type="search"
    placeholder="Search skins or weapons..."
    value={search}
    onChange={event => setSearch(event.target.value)}
  />

  <select
    value={rarityFilter}
    onChange={event => setRarityFilter(event.target.value)}
  >
    <option value="all">All rarities</option>

    {RARITIES.map((rarity, index) => (
      <option key={rarity} value={index}>
        {rarity}
      </option>
    ))}
  </select>

  <select
    value={sortBy}
    onChange={event => setSortBy(event.target.value)}
  >
    <option value="newest">Newest first</option>
    <option value="price-low">Price: Low to High</option>
    <option value="price-high">Price: High to Low</option>
  </select>

  <button
    onClick={() => {
      setSearch("");
      setRarityFilter("all");
      setSortBy("newest");
    }}
  >
    Reset Filters
  </button>

</div>

<p className="filter-results">
  Showing {filteredSkins.length} of {skins.length} skins
</p>


      {status && (
        <div className="transaction-status">
          {status}
        </div>
      )}

      {error && (
        <div className="error">{error}</div>
      )}

      {!account ? (
        <div className="empty-state">
          Connect your wallet to explore the marketplace.
        </div>

      ) : loading ? (
        <div className="empty-state">
          Loading marketplace from blockchain...
        </div>

      ) : loadError ? (
        <div className="error">{loadError}</div>

) : filteredSkins.length === 0 ? (
  <div className="empty-state">
    {skins.length === 0
      ? "No skins available for sale."
      : "No skins match your filters."}
  </div>    

      ) : (
        <div className="skin-grid">

          {filteredSkins.map((skin) => {

            const isSeller =
              skin.seller.toLowerCase() ===
              account.toLowerCase();

            return (

              <article
                key={skin.id}
                className="skin-card"
                style={{
                  "--rarity-color": RARITY_COLORS[skin.rarity]
                }}
              >

                <SkinPreview skin={skin} />

                <div className="skin-details">

                  <span className="skin-rarity">
                    {RARITIES[skin.rarity]}
                  </span>

                  <h3>{skin.name}</h3>
                  <p>{skin.weapon}</p>

                  <small>Token ID: #{skin.id}</small>

                  <div className="seller-address">
                    Seller: {skin.seller.slice(0, 6)}
                    ...{skin.seller.slice(-4)}
                  </div>

                  <div className="skin-price">
                    <small>PRICE</small>
                    <strong>
                      {formatEther(skin.price)} ETH
                    </strong>
                  </div>

                  {isSeller ? (

                    <button
                      className="cancel-button"
                      disabled={processing}
                      onClick={() =>
                        executeTransaction(skin, "cancel")
                      }
                    >
                      {processing
                        ? "Processing..."
                        : "Cancel Listing"}
                    </button>

                  ) : (

                    <button
                      className="buy-button"
                      disabled={processing}
                      onClick={() =>
                        executeTransaction(skin, "buy")
                      }
                    >
                      {processing
                        ? "Processing..."
                        : "Buy Skin"}
                    </button>

                  )}

                </div>

              </article>
            );
          })}

        </div>
      )}

    </section>
  );
}

export default Marketplace;
