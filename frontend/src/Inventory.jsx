
import SkinPreview from "./SkinPreview";
import { useState, useEffect } from "react";
import { BrowserProvider, Contract, parseEther } from "ethers";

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

function Inventory({ account, refreshVersion, onChanged }) {

  const [result, setResult] = useState(null);
  const [selling, setSelling] = useState(false);
  const [status, setStatus] = useState("");
  const [saleError, setSaleError] = useState("");

  const requestKey = `${account}:${refreshVersion}`;

  useEffect(() => {

    if (!account || !window.ethereum) return;

    let cancelled = false;

    async function loadInventory() {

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

        const nextTokenId = await nft.nextTokenId();
        const ownedSkins = [];

        for (let id = 1n; id < nextTokenId; id++) {

          const owner = await nft.ownerOf(id);

          if (
            owner.toLowerCase() === account.toLowerCase()
          ) {

            const skin = await nft.getSkin(id);

            ownedSkins.push({
              id: id.toString(),
              name: skin.name,
              weapon: skin.weapon,
              rarity: Number(skin.rarity)
            });
          }
        }

        if (!cancelled) {
          setResult({
            key: requestKey,
            skins: ownedSkins,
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

    loadInventory();

    return () => {
      cancelled = true;
    };

  }, [account, requestKey]);

  async function sellSkin(event, tokenId) {

    event.preventDefault();

    const data = new FormData(event.currentTarget);

    setSelling(true);
    setStatus("");
    setSaleError("");

    try {

      if (!account || !window.ethereum) {
        throw new Error("Connect your wallet first.");
      }

      const price = parseEther(data.get("price"));

      if (price <= 0n) {
        throw new Error("Price must be greater than zero.");
      }

      const provider = new BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();

      if (network.chainId !== 31337n) {
        throw new Error("Switch to Anvil Local.");
      }

      const signer = await provider.getSigner(account);

      const nft = new Contract(
        NFT_ADDRESS,
        NFT_ABI,
        signer
      );

      const market = new Contract(
        MARKETPLACE_ADDRESS,
        MARKETPLACE_ABI,
        signer
      );

      const approved = await nft.getApproved(tokenId);

      const approvedForAll = await nft.isApprovedForAll(
        account,
        MARKETPLACE_ADDRESS
      );

      if (
        approved.toLowerCase() !==
        MARKETPLACE_ADDRESS.toLowerCase()
        && !approvedForAll
      ) {

        const approvalGas = await nft.approve.estimateGas(
          MARKETPLACE_ADDRESS,
          tokenId
        );

        setStatus(
          `Step 1/2: Approve NFT. Estimated gas: ${approvalGas}`
        );

        const approvalTx = await nft.approve(
          MARKETPLACE_ADDRESS,
          tokenId,
          { gasLimit: approvalGas * 120n / 100n }
        );

        await approvalTx.wait();
      }

      const gasEstimate = await market.listSkin.estimateGas(
        tokenId,
        price
      );

      setStatus(
        `Step 2/2: Confirm listing. Estimated gas: ${gasEstimate}`
      );

      const tx = await market.listSkin(
        tokenId,
        price,
        { gasLimit: gasEstimate * 120n / 100n }
      );

      setStatus("Listing transaction pending...");

      const receipt = await tx.wait();

      setStatus(
        `Skin listed successfully! Gas used: ${receipt.gasUsed}`
      );

    } catch (err) {

      setStatus("");
      setSaleError(err.shortMessage || err.message);

    } finally {

      setSelling(false);
      await onChanged();
    }
  }

  const loading = result?.key !== requestKey;
  const skins = loading ? [] : result.skins;
  const error = loading ? "" : result.error;

  return (
    <section className="marketplace" id="inventory">

      <h2>My Inventory ({skins.length})</h2>

      {status && (
        <div className="transaction-status">
          {status}
        </div>
      )}

      {saleError && (
        <div className="error">{saleError}</div>
      )}

      {!account ? (
        <div className="empty-state">
          Connect your wallet to view your inventory.
        </div>

      ) : loading ? (
        <div className="empty-state">
          Loading inventory from blockchain...
        </div>

      ) : error ? (
        <div className="error">{error}</div>

      ) : skins.length === 0 ? (
        <div className="empty-state">
          You do not own any skins yet.
        </div>

      ) : (
        <div className="skin-grid">

          {skins.map((skin) => (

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

                <div className="ownership-label">
                  Owned by you
                </div>

                <form
                  className="sell-form"
                  onSubmit={(event) =>
                    sellSkin(event, skin.id)
                  }
                >

                  <input
                    name="price"
                    type="number"
                    min="0.000001"
                    step="any"
                    placeholder="Price in ETH"
                    required
                    disabled={selling}
                  />

                  <button disabled={selling}>
                    {selling ? "Processing..." : "Sell Skin"}
                  </button>

                </form>

              </div>

            </article>
          ))}

        </div>
      )}

    </section>
  );
}

export default Inventory;
