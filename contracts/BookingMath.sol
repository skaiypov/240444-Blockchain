pragma solidity ^0.8.26;

library BookingMath {
    function cost(uint256 quantity, uint256 price) internal pure returns (uint256) {
        return quantity * price;
    }
}