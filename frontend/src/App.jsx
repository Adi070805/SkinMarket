
import TransactionHistory from "./TransactionHistory";
import WithdrawFunds from "./WithdrawFunds";
import Marketplace from "./Marketplace";
import Inventory from "./Inventory";
import { useState, useEffect, useCallback, useRef } from "react";
import { BrowserProvider, Contract, formatEther } from "ethers";

import {
  NFT_ADDRESS,
  NFT_ABI,
  CHAIN_ID,
  RARITIES
} from "./contracts";

function App() {
  const [account, setAccount] = useState("");
  const [balance, setBalance] = useState("");
  const [error, setError] = useState("");
  const [connecting, setConnecting] = useState(false);

  const [minting, setMinting] = useState(false);
  const [inventoryVersion, setInventoryVersion] = useState(0);
  const [status, setStatus] = useState("");
  const [txHash, setTxHash] = useState("");

  const refreshId = useRef(0);

  const refreshWallet = useCallback(async () => {
    const id = ++refreshId.current;

    try {
      if (!window.ethereum) return;

      const accounts = await window.ethereum.request({
        method: "eth_accounts"
      });

      const chainId = await window.ethereum.request({
        method: "eth_chainId"
      });

      if (id !== refreshId.current) return;

      if (accounts.length === 0 || chainId !== CHAIN_ID) {
        setAccount("");
        setBalance("");
        return;
      }

      const provider = new BrowserProvider(window.ethereum);
      const ethBalance = await provider.getBalance(accounts[0]);

      if (id !== refreshId.current) return;

      setAccount(accounts[0]);
      setBalance(formatEther(ethBalance));

    } catch (err) {
      if (id !== refreshId.current) return;

      setAccount("");
      setBalance("");
      setError(err.shortMessage || err.message);
    }
  }, []);

 
useEffect(() => {
  const ethereum = window.ethereum;

  if (!ethereum) return;

  let cancelled = false;

  ethereum.on("accountsChanged", refreshWallet);
  ethereum.on("chainChanged", refreshWallet);

  queueMicrotask(() => {
    if (!cancelled) {
      refreshWallet();
    }
  });

  return () => {
    cancelled = true;

    refreshId.current = refreshId.current + 1;

    ethereum.removeListener(
      "accountsChanged",
      refreshWallet
    );

    ethereum.removeListener(
      "chainChanged",
      refreshWallet
    );
  };
}, [refreshWallet]);


  async function connectWallet() {
    setError("");
    setConnecting(true);

    try {
      if (!window.ethereum) {
        throw new Error("MetaMask is not installed.");
      }

      await window.ethereum.request({
        method: "eth_requestAccounts"
      });

      const chainId = await window.ethereum.request({
        method: "eth_chainId"
      });

      if (chainId !== CHAIN_ID) {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: CHAIN_ID }]
        });
      }

      await refreshWallet();

    } catch (err) {
      setError(err.shortMessage || err.message);
    } finally {
      setConnecting(false);
    }
  }

  async function mintSkin(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);

    const skinName = data.get("skinName").trim();
    const weapon = data.get("weapon");
    const rarity = Number(data.get("rarity"));

    setError("");
    setStatus("");
    setTxHash("");
    setMinting(true);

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

      if (await provider.getCode(NFT_ADDRESS) === "0x") {
        throw new Error("NFT contract is not deployed.");
      }

      const nft = new Contract(
        NFT_ADDRESS,
        NFT_ABI,
        signer
      );

      const metadata = {
        name: skinName,
        description: `${weapon} - ${RARITIES[rarity]} skin`,
        attributes: [
          { trait_type: "Weapon", value: weapon },
          { trait_type: "Rarity", value: RARITIES[rarity] }
        ]
      };

      const metadataURI =
        "data:application/json," +
        encodeURIComponent(JSON.stringify(metadata));

      const gasEstimate = await nft.mintSkin.estimateGas(
        skinName,
        weapon,
        rarity,
        metadataURI
      );

      setStatus(
        `Estimated gas: ${gasEstimate.toString()} units. Confirm in MetaMask.`
      );

      const tx = await nft.mintSkin(
        skinName,
        weapon,
        rarity,
        metadataURI,
        {
          gasLimit: gasEstimate * 120n / 100n
        }
      );

      setTxHash(tx.hash);
      setStatus("Transaction pending...");

      const receipt = await tx.wait();

      setStatus(
        `Skin created successfully! Gas used: ${receipt.gasUsed.toString()} units.`
      );

      form.reset();
      setInventoryVersion(previous => previous + 1);
      await refreshWallet();

    } catch (err) {
      setStatus("");
      setError(err.shortMessage || err.message);
    } finally {
      setMinting(false);
    }
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="logo">
          SKIN<span>MARKET</span>
        </div>

        <nav>
  <a href="#history">History</a>        
  <a href="#funds">My Earnings</a>
  <a href="#marketplace">Marketplace</a>
  <a href="#inventory">My Inventory</a>
  <a href="#create">Create Skin</a>
        </nav>
        <button
          onClick={connectWallet}
          disabled={connecting || minting}
        >
          {connecting
            ? "Connecting..."
            : account
              ? `${account.slice(0, 6)}...${account.slice(-4)}`
              : "Connect Wallet"}
        </button>
      </header>

      <main className="container">

        <section className="hero">
          <div className="eyebrow">
            DECENTRALIZED NFT MARKETPLACE
          </div>

          <h1>Trade. Collect. Own.</h1>

          <p>
            Discover a new way to collect and trade virtual
            gaming skins on the Ethereum blockchain.
          </p>
        </section>

        <section className="dashboard">
          <div className="stat-card">
            <h3>Wallet status</h3>

            <strong className={account ? "online" : ""}>
              {account ? "Connected" : "Disconnected"}
            </strong>
          </div>

          <div className="stat-card">
            <h3>Wallet balance</h3>

            <strong>
              {account
                ? `${Number(balance).toFixed(4)} ETH`
                : "-- ETH"}
            </strong>
          </div>

          <div className="stat-card">
            <h3>Target blockchain</h3>
            <strong>Anvil Local</strong>
            <small>Chain ID: 31337</small>
          </div>
        </section>

        {account && (
          <section className="account-panel">
            <h3>Connected wallet</h3>
            <p>{account}</p>
          </section>
        )}

        {error && (
          <div className="error">{error}</div>
        )}
        <WithdrawFunds
  key={`funds:${account}`}
  account={account}
  refreshVersion={inventoryVersion}
  onChanged={async () => {
    setInventoryVersion(previous => previous + 1);
    await refreshWallet();
  }}
/>
        <Inventory   key={`inventory:${account}`}
  account={account}
  account={account}
  refreshVersion={inventoryVersion}
  onChanged={async () => {
    setInventoryVersion(previous => previous + 1);
    await refreshWallet();
  }}
/>
        <section className="marketplace" id="create">

          <h2>Create a new skin</h2>

          <form className="skin-form" onSubmit={mintSkin}>

            <label>
              Skin name

              <input
                name="skinName"
                placeholder="Crimson Dragon"
                maxLength={60}
                required
              />
            </label>

            <label>
              Weapon

              <select name="weapon">
                <option>AK-47</option>
                <option>AWP</option>
                <option>M4A4</option>
                <option>M4A1-S</option>
                <option>Desert Eagle</option>
                <option>Glock-18</option>
                <option>Karambit</option>
                <option>Butterfly Knife</option>
              </select>
            </label>

            <label>
              Rarity

              <select name="rarity">
                {RARITIES.map((rarity, index) => (
                  <option key={rarity} value={index}>
                    {rarity}
                  </option>
                ))}
              </select>
            </label>

            <button disabled={!account || minting || connecting}>
              {minting ? "Creating skin..." : "Mint NFT"}
            </button>

            {!account && (
              <small>Connect your wallet to create a skin.</small>
            )}

          </form>

          {status && (
            <div className="transaction-status">
              {status}
            </div>
          )}

          {txHash && (
            <div className="transaction-hash">
              Transaction hash: {txHash}
            </div>
          )}

        </section>

        <Marketplace
  key={`marketplace:${account}`}
  account={account}
  account={account}
  refreshVersion={inventoryVersion}
  onChanged={async () => {
    setInventoryVersion(previous => previous + 1);
    await refreshWallet();
  }}
/>
<TransactionHistory
  account={account}
  refreshVersion={inventoryVersion}
/>
      </main>

      <footer>
        SkinMarket | Ethereum Local Network | Academic Project
      </footer>

    </div>
  );
}

export default App;
