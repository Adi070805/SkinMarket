// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {SkinNFT} from "../src/SkinNFT.sol";

contract SkinNFTTest is Test {
    SkinNFT public nft;

    address public seller;
    address public buyer;

    function setUp() public {
        nft = new SkinNFT();

        seller = makeAddr("seller");
        buyer = makeAddr("buyer");
    }

    function testMintSkin() public {
        vm.prank(seller);

        uint256 tokenId = nft.mintSkin("Crimson Dragon", "AK-47", SkinNFT.Rarity.Legendary, "ipfs://test-metadata");

        assertEq(tokenId, 1);
        assertEq(nft.ownerOf(tokenId), seller);
        assertEq(nft.balanceOf(seller), 1);
    }

    function testSkinMetadata() public {
        vm.prank(seller);

        uint256 tokenId = nft.mintSkin("Blue Phantom", "AWP", SkinNFT.Rarity.Rare, "ipfs://blue-phantom");

        SkinNFT.Skin memory skin = nft.getSkin(tokenId);

        assertEq(skin.name, "Blue Phantom");
        assertEq(skin.weapon, "AWP");

        assertEq(uint256(skin.rarity), uint256(SkinNFT.Rarity.Rare));

        assertEq(nft.tokenURI(tokenId), "ipfs://blue-phantom");
    }

    function testUniqueTokenIds() public {
        vm.startPrank(seller);

        uint256 firstId = nft.mintSkin("Dragon", "AK-47", SkinNFT.Rarity.Legendary, "ipfs://dragon");

        uint256 secondId = nft.mintSkin("Phantom", "AWP", SkinNFT.Rarity.Rare, "ipfs://phantom");

        vm.stopPrank();

        assertEq(firstId, 1);
        assertEq(secondId, 2);
        assertEq(nft.balanceOf(seller), 2);
    }

    function testInvalidName() public {
        vm.prank(seller);

        vm.expectRevert(bytes("Invalid name"));

        nft.mintSkin("", "AK-47", SkinNFT.Rarity.Common, "ipfs://test");
    }

    function testTransferSkin() public {
        vm.startPrank(seller);

        uint256 tokenId = nft.mintSkin("Nightmare", "M4A4", SkinNFT.Rarity.Epic, "ipfs://nightmare");

        nft.transferFrom(seller, buyer, tokenId);

        vm.stopPrank();

        assertEq(nft.ownerOf(tokenId), buyer);
        assertEq(nft.balanceOf(seller), 0);
        assertEq(nft.balanceOf(buyer), 1);
    }

    function testRarityName() public view {
        assertEq(nft.getRarityName(SkinNFT.Rarity.Legendary), "Legendary");
    }
}
