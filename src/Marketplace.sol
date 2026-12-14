// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {SkinNFT} from "./SkinNFT.sol";
import {ReentrancyGuard} from "../lib/openzeppelin-contracts/contracts/utils/ReentrancyGuard.sol";

contract Marketplace is ReentrancyGuard {
    SkinNFT public immutable nft;

    struct Listing {
        address seller;
        uint256 price;
        bool active;
    }

    mapping(uint256 => Listing) public listings;
    mapping(address => uint256) public pendingWithdrawals;

    event SkinListed(uint256 indexed tokenId, address indexed seller, uint256 price);

    event SkinSold(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price);

    event ListingCancelled(uint256 indexed tokenId, address indexed seller);

    event FundsWithdrawn(address indexed user, uint256 amount);

    constructor(address nftAddress) {
        require(nftAddress != address(0), "Invalid NFT address");
        nft = SkinNFT(nftAddress);
    }

    modifier onlySeller(uint256 tokenId) {
        require(listings[tokenId].active, "Listing inactive");
        require(listings[tokenId].seller == msg.sender, "Not seller");
        _;
    }

    function listSkin(uint256 tokenId, uint256 price) external nonReentrant {
        require(price > 0, "Invalid price");
        require(nft.ownerOf(tokenId) == msg.sender, "Not owner");
        require(!listings[tokenId].active, "Already listed");
        require(_isApproved(tokenId), "Marketplace not approved");

        listings[tokenId] = Listing(msg.sender, price, true);

        emit SkinListed(tokenId, msg.sender, price);

        nft.transferFrom(msg.sender, address(this), tokenId);
    }

    function buySkin(uint256 tokenId) external payable nonReentrant {
        Listing memory listing = listings[tokenId];

        require(listing.active, "Listing inactive");
        require(msg.sender != listing.seller, "Cannot buy own skin");
        require(msg.value == listing.price, "Incorrect payment");

        delete listings[tokenId];

        pendingWithdrawals[listing.seller] += msg.value;

        emit SkinSold(tokenId, listing.seller, msg.sender, msg.value);

        nft.safeTransferFrom(address(this), msg.sender, tokenId);
    }

    function cancelListing(uint256 tokenId) external nonReentrant onlySeller(tokenId) {
        delete listings[tokenId];

        emit ListingCancelled(tokenId, msg.sender);

        nft.transferFrom(address(this), msg.sender, tokenId);
    }

    function withdrawFunds() external nonReentrant {
        uint256 amount = pendingWithdrawals[msg.sender];

        require(amount > 0, "No funds available");

        pendingWithdrawals[msg.sender] = 0;

        emit FundsWithdrawn(msg.sender, amount);

        _sendETH(amount);
    }

    function isListed(uint256 tokenId) public view returns (bool) {
        return listings[tokenId].active;
    }

    function _isApproved(uint256 tokenId) internal view returns (bool) {
        return nft.getApproved(tokenId) == address(this) || nft.isApprovedForAll(msg.sender, address(this));
    }

    function _sendETH(uint256 amount) private {
        (bool success,) = payable(msg.sender).call{value: amount}("");

        require(success, "ETH transfer failed");
    }
}
