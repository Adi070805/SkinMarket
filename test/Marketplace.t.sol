// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {SkinNFT} from "../src/SkinNFT.sol";
import {Marketplace} from "../src/Marketplace.sol";

contract MarketplaceTest is Test {
    SkinNFT public nft;
    Marketplace public market;

    address public seller;
    address public buyer;

    uint256 public tokenId;
    uint256 public constant PRICE = 2 ether;

    event SkinListed(uint256 indexed tokenId, address indexed seller, uint256 price);

    function setUp() public {
        nft = new SkinNFT();
        market = new Marketplace(address(nft));

        seller = makeAddr("seller");
        buyer = makeAddr("buyer");

        vm.deal(seller, 10 ether);
        vm.deal(buyer, 10 ether);

        vm.prank(seller);

        tokenId = nft.mintSkin("Crimson Dragon", "AK-47", SkinNFT.Rarity.Legendary, "ipfs://crimson-dragon");
    }

    function _listSkin() internal {
        vm.startPrank(seller);

        nft.approve(address(market), tokenId);
        market.listSkin(tokenId, PRICE);

        vm.stopPrank();
    }

    function _buySkin() internal {
        _listSkin();

        vm.prank(buyer);
        market.buySkin{value: PRICE}(tokenId);
    }

    function testListSkin() public {
        vm.startPrank(seller);

        nft.approve(address(market), tokenId);

        vm.expectEmit(true, true, false, true, address(market));
        emit SkinListed(tokenId, seller, PRICE);

        market.listSkin(tokenId, PRICE);

        vm.stopPrank();

        assertTrue(market.isListed(tokenId));
        assertEq(nft.ownerOf(tokenId), address(market));

        (address listedSeller, uint256 listedPrice, bool active) = market.listings(tokenId);

        assertEq(listedSeller, seller);
        assertEq(listedPrice, PRICE);
        assertTrue(active);
    }

    function testBuySkin() public {
        _buySkin();

        assertEq(nft.ownerOf(tokenId), buyer);
        assertFalse(market.isListed(tokenId));
        assertEq(market.pendingWithdrawals(seller), PRICE);
        assertEq(address(market).balance, PRICE);
        assertEq(buyer.balance, 8 ether);
    }

    function testWithdrawFunds() public {
        _buySkin();

        uint256 balanceBefore = seller.balance;

        vm.prank(seller);
        market.withdrawFunds();

        assertEq(seller.balance, balanceBefore + PRICE);
        assertEq(market.pendingWithdrawals(seller), 0);
        assertEq(address(market).balance, 0);

        vm.prank(seller);
        vm.expectRevert(bytes("No funds available"));
        market.withdrawFunds();
    }

    function testCancelListing() public {
        _listSkin();

        vm.prank(seller);
        market.cancelListing(tokenId);

        assertFalse(market.isListed(tokenId));
        assertEq(nft.ownerOf(tokenId), seller);
    }

    function testCannotListWithoutApproval() public {
        vm.prank(seller);
        vm.expectRevert(bytes("Marketplace not approved"));

        market.listSkin(tokenId, PRICE);
    }

    function testCannotListWithoutOwnership() public {
        vm.prank(buyer);
        vm.expectRevert(bytes("Not owner"));

        market.listSkin(tokenId, PRICE);
    }

    function testCannotListWithZeroPrice() public {
        vm.prank(seller);
        vm.expectRevert(bytes("Invalid price"));

        market.listSkin(tokenId, 0);
    }

    function testCannotBuyWithWrongPayment() public {
        _listSkin();

        vm.prank(buyer);
        vm.expectRevert(bytes("Incorrect payment"));

        market.buySkin{value: 1 ether}(tokenId);
    }

    function testCannotBuyOwnSkin() public {
        _listSkin();

        vm.prank(seller);
        vm.expectRevert(bytes("Cannot buy own skin"));

        market.buySkin{value: PRICE}(tokenId);
    }

    function testCannotCancelAsBuyer() public {
        _listSkin();

        vm.prank(buyer);
        vm.expectRevert(bytes("Not seller"));

        market.cancelListing(tokenId);
    }

    function testCannotBuyTwice() public {
        _buySkin();

        vm.prank(buyer);
        vm.expectRevert(bytes("Listing inactive"));

        market.buySkin{value: PRICE}(tokenId);
    }

    function testCannotWithdrawWithoutFunds() public {
        vm.prank(buyer);
        vm.expectRevert(bytes("No funds available"));

        market.withdrawFunds();
    }
}
