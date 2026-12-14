// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {
    ERC721URIStorage,
    ERC721
} from "../lib/openzeppelin-contracts/contracts/token/ERC721/extensions/ERC721URIStorage.sol";

contract SkinNFT is ERC721URIStorage {
    enum Rarity {
        Common,
        Uncommon,
        Rare,
        Epic,
        Legendary
    }

    struct Skin {
        string name;
        string weapon;
        Rarity rarity;
    }

    uint256 public nextTokenId = 1;

    mapping(uint256 => Skin) private skins;

    event SkinMinted(uint256 indexed tokenId, address indexed creator, string name, Rarity rarity);

    constructor() ERC721("SkinMarket", "SKIN") {}

    function mintSkin(string calldata skinName, string calldata weapon, Rarity rarity, string calldata metadataURI)
        external
        returns (uint256)
    {
        require(bytes(skinName).length > 0, "Invalid name");
        require(bytes(weapon).length > 0, "Invalid weapon");
        require(bytes(metadataURI).length > 0, "Invalid metadata");

        uint256 tokenId = nextTokenId;
        nextTokenId++;

        skins[tokenId] = Skin(skinName, weapon, rarity);

        emit SkinMinted(tokenId, msg.sender, skinName, rarity);

        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, metadataURI);

        return tokenId;
    }

    function getSkin(uint256 tokenId) external view returns (Skin memory) {
        ownerOf(tokenId);
        return skins[tokenId];
    }

    function getRarityName(Rarity rarity) external pure returns (string memory) {
        if (rarity == Rarity.Common) return "Common";
        if (rarity == Rarity.Uncommon) return "Uncommon";
        if (rarity == Rarity.Rare) return "Rare";
        if (rarity == Rarity.Epic) return "Epic";

        return "Legendary";
    }
}
