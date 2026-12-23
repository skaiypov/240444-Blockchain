# Workshop Booking

This project is part of my second Blockchain assignment.

The main idea is to create a smart contract where students
can book seats for a university workshop.

The owner gives credits to students. Students can use these
credits to book seats and get them back if they cancel.

## Tools

- Solidity 0.8.26
- Hardhat 2.28.0
- OpenZeppelin Contracts 5.4.0
- Node.js 22.24.0
- npm 10.9.9

## Setup

Install dependencies

`npm ci`

Compile contracts

`npx hardhat compile`

## Workshop parameters

Student ID: 240444

- n = 44
- Capacity = 10 + (44 % 6) = 12
- Unit price = 1 + (44 % 4) = 1

The workshop has 12 seats. Each seat costs 1 credit.

## Contract design

The project has three main parts.

- WorkshopBooking handles credits, bookings and cancellations.
- Ownable checks who owns the contract.
- BookingMath calculates the cost of seats and refunds.

There are three accounts for local testing.

- Owner
- Student A
- Student B

## Expected results

| Action | Credits A | Seats A | Total booked | Available seats |
|--------|-----------|---------|--------------|-----------------|
| Initial state | 0 | 0 | 0 | 12 |
| Grant 3 credits | 3 | 0 | 0 | 12 |
| Book 2 seats | 1 | 2 | 2 | 10 |
| Cancel 1 seat | 2 | 1 | 1 | 11 |