# Assignment 2 - Workshop Booking

Student ID: 240444

## Part A. Contract Design

### Project overview

The goal of this project is to create a simple booking system
for a university workshop. The owner gives practice credits
to students. Students can spend these credits to book seats.
They can also cancel their bookings and get their credits back.

### Workshop parameters

- n = 44
- Capacity = 10 + (44 % 6) = 12
- Unit price = 1 + (44 % 4) = 1

### Contract diagram

```mermaid
flowchart TD
    A[Owner] -->|Grant credits| D[WorkshopBooking]
    B[Student A] -->|Book and cancel own seats| D
    C[Student B] -->|Book and cancel own seats| D
    D -->|Inherits| E[Ownable]
    D -->|Calculate cost and refund| F[BookingMath]
```

### State variables

| Variable | Type | Purpose | Changed by |
|----------|------|---------|------------|
| capacity | uint256 | Maximum number of seats | Constructor |
| unitPrice | uint256 | Price of one seat | Constructor |
| totalBooked | uint256 | Total booked seats | book, cancel |
| credits | mapping(address => uint256) | Student credit balance | grantCredits, book, cancel |
| seats | mapping(address => uint256) | Student bookings | book, cancel |

### Ethereum concepts

An externally owned account (EOA) is controlled by a user
with a private key. In this project, the owner and both
students use EOAs. A contract account works through its
code. WorkshopBooking is an example of a contract account.

The msg.sender variable shows the address of the account
that calls a function. I use it to identify which student
is booking or cancelling seats. This helps keep each
student's bookings separate.

A transaction can change the data stored in a contract.
For example, booking a seat changes the student's credit
balance and the number of available seats. A transaction
uses gas.

A view function only reads data. For example, a student
can check the number of available seats without changing
anything. A normal off-chain view call does not require
a gas payment.

The Ethereum Virtual Machine (EVM) runs the compiled
contract code. It processes instructions and updates
the contract state when needed.

### Prediction

I expect the workshop to start with 12 available seats.
The owner gives 3 credits to student A. After booking
2 seats, student A should have 1 credit left.

When student A cancels 1 seat, the contract should
return 1 credit. In the end, student A should have
2 credits and 1 booked seat. The workshop should
have 11 available seats.

| Action | Credits A | Seats A | Total booked | Available seats |
|--------|-----------|---------|--------------|-----------------|
| Initial state | 0 | 0 | 0 | 12 |
| Grant 3 credits | 3 | 0 | 0 | 12 |
| Book 2 seats | 1 | 2 | 2 | 10 |
| Cancel 1 seat | 2 | 1 | 1 | 11 |