const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("WorkshopBookingImmutable", function () {
    let contract;
    let owner;
    let studentA;
    let studentB;

    beforeEach(async function () {
        const accounts = await ethers.getSigners();

        owner = accounts[0];
        studentA = accounts[1];
        studentB = accounts[2];

        const WorkshopBookingImmutable = await ethers.getContractFactory("WorkshopBookingImmutable");

        contract = await WorkshopBookingImmutable.deploy(12, 1);
        await contract.waitForDeployment();
    });

    it("T1: Contract starts with correct values", async function () {
        expect(await contract.owner()).to.equal(owner.address);
        expect(await contract.capacity()).to.equal(12);
        expect(await contract.unitPrice()).to.equal(1);
        expect(await contract.totalBooked()).to.equal(0);
        expect(await contract.availableSeats()).to.equal(12);
    });

    it("T1: Capacity cannot be zero", async function () {
        const WorkshopBookingImmutable = await ethers.getContractFactory("WorkshopBookingImmutable");

        await expect(WorkshopBookingImmutable.deploy(0, 1))
            .to.be.revertedWith("Capacity must be positive");
    });

    it("T1: Price cannot be zero", async function () {
        const WorkshopBookingImmutable = await ethers.getContractFactory("WorkshopBookingImmutable");

        await expect(WorkshopBookingImmutable.deploy(12, 0))
            .to.be.revertedWith("Price must be positive");
    });

    it("T2: Owner can give credits", async function () {
        await expect(contract.grantCredits(studentA.address, 5))
            .to.emit(contract, "CreditsGranted")
            .withArgs(studentA.address, 5);

        expect(await contract.credits(studentA.address)).to.equal(5);
    });

    it("T3: Student cannot give credits", async function () {
        await expect(
            contract.connect(studentA).grantCredits(studentB.address, 5)
        ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");

        expect(await contract.credits(studentB.address)).to.equal(0);
        expect(await contract.seats(studentB.address)).to.equal(0);
        expect(await contract.totalBooked()).to.equal(0);
    });

    it("T3: Cannot give credits to zero address", async function () {
        await expect(contract.grantCredits(ethers.ZeroAddress, 5))
            .to.be.revertedWith("Invalid address");

        expect(await contract.credits(ethers.ZeroAddress)).to.equal(0);
        expect(await contract.seats(ethers.ZeroAddress)).to.equal(0);
        expect(await contract.totalBooked()).to.equal(0);
    });

    it("T3: Cannot give zero credits", async function () {
        await expect(contract.grantCredits(studentA.address, 0))
            .to.be.revertedWith("Amount must be positive");

        expect(await contract.credits(studentA.address)).to.equal(0);
        expect(await contract.seats(studentA.address)).to.equal(0);
        expect(await contract.totalBooked()).to.equal(0);
    });

    it("T4: Student can book seats", async function () {
        await contract.grantCredits(studentA.address, 5);

        await expect(contract.connect(studentA).book(2))
            .to.emit(contract, "SeatsBooked")
            .withArgs(studentA.address, 2, 2);

        expect(await contract.credits(studentA.address)).to.equal(3);
        expect(await contract.seats(studentA.address)).to.equal(2);
        expect(await contract.totalBooked()).to.equal(2);
        expect(await contract.availableSeats()).to.equal(10);
    });

    it("T5: Student can book seats again", async function () {
        await contract.grantCredits(studentA.address, 5);
        await contract.grantCredits(studentB.address, 3);

        await contract.connect(studentA).book(2);

        await expect(contract.connect(studentA).book(1))
            .to.emit(contract, "SeatsBooked")
            .withArgs(studentA.address, 1, 1);

        expect(await contract.credits(studentA.address)).to.equal(2);
        expect(await contract.seats(studentA.address)).to.equal(3);
        expect(await contract.credits(studentB.address)).to.equal(3);
        expect(await contract.seats(studentB.address)).to.equal(0);
        expect(await contract.totalBooked()).to.equal(3);
        expect(await contract.availableSeats()).to.equal(9);
    });

    it("T6: Cannot book zero seats", async function () {
        await contract.grantCredits(studentA.address, 5);

        await expect(contract.connect(studentA).book(0))
            .to.be.revertedWith("Quantity must be positive");

        expect(await contract.credits(studentA.address)).to.equal(5);
        expect(await contract.seats(studentA.address)).to.equal(0);
        expect(await contract.totalBooked()).to.equal(0);
    });

    it("T7: Cannot book without enough credits", async function () {
        await contract.grantCredits(studentA.address, 1);

        await expect(contract.connect(studentA).book(3))
            .to.be.revertedWith("Not enough credits");

        expect(await contract.credits(studentA.address)).to.equal(1);
        expect(await contract.seats(studentA.address)).to.equal(0);
        expect(await contract.totalBooked()).to.equal(0);
    });

    it("T8: Cannot book more than available seats", async function () {
        await contract.grantCredits(studentA.address, 20);

        await expect(contract.connect(studentA).book(13))
            .to.be.revertedWith("Not enough seats");

        expect(await contract.credits(studentA.address)).to.equal(20);
        expect(await contract.seats(studentA.address)).to.equal(0);
        expect(await contract.totalBooked()).to.equal(0);
    });

    it("T9: Student can cancel some seats", async function () {
        await contract.grantCredits(studentA.address, 5);
        await contract.connect(studentA).book(3);

        await expect(contract.connect(studentA).cancel(1))
            .to.emit(contract, "SeatsCancelled")
            .withArgs(studentA.address, 1, 1);

        expect(await contract.credits(studentA.address)).to.equal(3);
        expect(await contract.seats(studentA.address)).to.equal(2);
        expect(await contract.totalBooked()).to.equal(2);
        expect(await contract.availableSeats()).to.equal(10);
    });

    it("T10: Cannot cancel zero seats", async function () {
        await contract.grantCredits(studentA.address, 5);
        await contract.connect(studentA).book(2);

        await expect(contract.connect(studentA).cancel(0))
            .to.be.revertedWith("Quantity must be positive");

        expect(await contract.credits(studentA.address)).to.equal(3);
        expect(await contract.seats(studentA.address)).to.equal(2);
        expect(await contract.totalBooked()).to.equal(2);
    });

    it("T10: Cannot cancel more seats than booked", async function () {
        await contract.grantCredits(studentA.address, 5);
        await contract.connect(studentA).book(2);

        await expect(contract.connect(studentA).cancel(3))
            .to.be.revertedWith("Not enough booked seats");

        expect(await contract.credits(studentA.address)).to.equal(3);
        expect(await contract.seats(studentA.address)).to.equal(2);
        expect(await contract.totalBooked()).to.equal(2);
    });

    it("T10: Student cannot cancel another student's seats", async function () {
        await contract.grantCredits(studentA.address, 5);
        await contract.connect(studentA).book(2);

        await expect(contract.connect(studentB).cancel(1))
            .to.be.revertedWith("Not enough booked seats");

        expect(await contract.credits(studentA.address)).to.equal(3);
        expect(await contract.seats(studentA.address)).to.equal(2);
        expect(await contract.credits(studentB.address)).to.equal(0);
        expect(await contract.seats(studentB.address)).to.equal(0);
        expect(await contract.totalBooked()).to.equal(2);
    });
});
