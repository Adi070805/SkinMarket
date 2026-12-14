
export const NFT_ADDRESS =
  "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export const MARKETPLACE_ADDRESS =
  "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

export const CHAIN_ID = "0x7a69";

export const NFT_ABI = [
  "function mintSkin(string skinName, string weapon, uint8 rarity, string metadataURI) external returns (uint256)",
  "function nextTokenId() view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function balanceOf(address owner) view returns (uint256)",
  "function getSkin(uint256 tokenId) view returns (tuple(string name, string weapon, uint8 rarity))",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function approve(address to, uint256 tokenId)",
  "function getApproved(uint256 tokenId) view returns (address)",
"function isApprovedForAll(address owner, address operator) view returns (bool)",
  "event SkinMinted(uint256 indexed tokenId, address indexed creator, string name, uint8 rarity)"
];

export const RARITIES = [
  "Common",
  "Uncommon",
  "Rare",
  "Epic",
  "Legendary"
];


export const MARKETPLACE_ABI = [
  "function listSkin(uint256 tokenId, uint256 price)",
  "function buySkin(uint256 tokenId) payable",
  "function cancelListing(uint256 tokenId)",
  "function withdrawFunds()",
  "function isListed(uint256 tokenId) view returns (bool)",
  "function listings(uint256 tokenId) view returns (address seller, uint256 price, bool active)",
  "function pendingWithdrawals(address user) view returns (uint256)",

  "event SkinListed(uint256 indexed tokenId, address indexed seller, uint256 price)",
  "event SkinSold(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price)",
  "event ListingCancelled(uint256 indexed tokenId, address indexed seller)",
  "event FundsWithdrawn(address indexed user, uint256 amount)"
];
