# Workshop Booking

This project is part of my second Blockchain assignment.

I created a smart contract for a university workshop.
The owner can give credits to students. Students can use
these credits to book seats and get them back when they cancel.

The project runs on a local Hardhat network.

## Student information

Student ID: 240444

- n = 44
- Capacity = 10 + (44 % 6) = 12
- Unit price = 1 + (44 % 4) = 1

The workshop has 12 seats. Each seat costs 1 credit.

## Tools

- Solidity 0.8.26
- Hardhat 2.28.0
- OpenZeppelin Contracts 5.4.0
- Node.js 22.24.0
- npm 10.9.9
- Ethers.js 6.15.0
- Chai 4.5.0
- Solidity Coverage 0.8.16

## Project structure

| Folder | Description |
|--------|-------------|
| contracts | Smart contracts and the math library |
| scripts | Deployment and gas comparison scripts |
| test | Automated tests for both versions |
| evidence | Test results and transaction details |

## Contracts

- WorkshopBooking.sol is the main contract.
- WorkshopBookingImmutable.sol uses an immutable unit price.
- BookingMath.sol calculates booking costs and refunds.

Both versions use Ownable from OpenZeppelin.

## How to run the project

Install the dependencies.

```bash
npm ci
```

Compile the contracts.

```bash
npx hardhat compile
```

Run all tests.

```bash
npx hardhat test
```

Check test coverage.

```bash
npx hardhat coverage
```

Deploy the main contract and run the booking example.

```bash
npx hardhat run scripts/deploy.js
```

Compare gas usage between the two contracts.

```bash
npx hardhat run scripts/compareGas.js
```

These commands use the local Hardhat network.
No real ETH is needed.

## Booking example

The owner gives 3 credits to Student A.
Student A books 2 seats and then cancels 1 seat.

| Action | Credits A | Seats A | Total booked | Available seats |
|--------|-----------|---------|--------------|-----------------|
| Initial state | 0 | 0 | 0 | 12 |
| Grant 3 credits | 3 | 0 | 0 | 12 |
| Book 2 seats | 1 | 2 | 2 | 10 |
| Cancel 1 seat | 2 | 1 | 1 | 11 |

The actual results matched my predictions.

## Test results

I ran 16 tests for each contract.

- Total tests: 32
- Passed: 32
- Failed: 0

| Coverage type | Result |
|---------------|--------|
| Statements | 100% |
| Branches | 100% |
| Functions | 100% |
| Lines | 100% |

## Gas comparison

I changed unitPrice to immutable in the second contract
and compared the gas usage of both versions.

| Operation | Original | Immutable | Gas saved |
|-----------|----------|-----------|-----------|
| Deployment | 992689 | 989354 | 3335 |
| Booking | 78672 | 76572 | 2100 |

The immutable version used 2.67% less gas for booking
in this experiment.

## Evidence

- [First test](evidence/first-test.txt)
- [Initial test results](evidence/test-results.txt)
- [Initial coverage](evidence/coverage.txt)
- [Final test results](evidence/final-tests.txt)
- [Final coverage](evidence/final-coverage.txt)
- [Deployment results](evidence/deployment.txt)
- [Gas comparison](evidence/gas-comparison.txt)

## Documentation

- [Assignment report](report.md)
- [Development log](development-log.md)
