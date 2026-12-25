pragma solidity ^0.8.26;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./BookingMath.sol";

contract WorkshopBookingImmutable is Ownable {
    uint256 public capacity;
    uint256 public immutable unitPrice;
    uint256 public totalBooked;

    mapping(address => uint256) public credits;
    mapping(address => uint256) public seats;

    event CreditsGranted(address indexed student, uint256 amount);
    event SeatsBooked(address indexed student, uint256 quantity, uint256 totalCost);
    event SeatsCancelled(address indexed student, uint256 quantity, uint256 refund);

    constructor(uint256 C, uint256 P) Ownable(msg.sender) {
        require(C > 0, "Capacity must be positive");
        require(P > 0, "Price must be positive");

        capacity = C;
        unitPrice = P;
    }

    modifier positiveQuantity(uint256 quantity) {
        require(quantity > 0, "Quantity must be positive");
        _;
    }

    function grantCredits(address student, uint256 amount) public onlyOwner {
        require(student != address(0), "Invalid address");
        require(amount > 0, "Amount must be positive");

        credits[student] += amount;

        emit CreditsGranted(student, amount);
    }

    function book(uint256 quantity) public positiveQuantity(quantity) {
        uint256 totalCost = BookingMath.cost(quantity, unitPrice);

        require(quantity <= availableSeats(), "Not enough seats");
        require(credits[msg.sender] >= totalCost, "Not enough credits");

        credits[msg.sender] -= totalCost;
        seats[msg.sender] += quantity;
        totalBooked += quantity;

        emit SeatsBooked(msg.sender, quantity, totalCost);
    }

    function cancel(uint256 quantity) public positiveQuantity(quantity) {
        require(seats[msg.sender] >= quantity, "Not enough booked seats");

        uint256 refund = BookingMath.cost(quantity, unitPrice);

        seats[msg.sender] -= quantity;
        totalBooked -= quantity;
        credits[msg.sender] += refund;

        emit SeatsCancelled(msg.sender, quantity, refund);
    }

    function availableSeats() public view returns (uint256) {
        return capacity - totalBooked;
    }
}