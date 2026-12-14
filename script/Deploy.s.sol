
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {SkinNFT} from "../src/SkinNFT.sol";
import {Marketplace} from "../src/Marketplace.sol";

contract Deploy is Script {

    function run() external {

        vm.startBroadcast();

        SkinNFT nft = new SkinNFT();

        Marketplace market = new Marketplace(address(nft));

        vm.stopBroadcast();

        console2.log("SkinNFT address:", address(nft));
        console2.log("Marketplace address:", address(market));
    }
}
