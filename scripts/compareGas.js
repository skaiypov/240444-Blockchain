const { ethers } = require("hardhat");

async function measureGas(contractName) {
    const accounts = await ethers.getSigners();

    const owner = accounts[0];
    const studentA = accounts[1];

    const capacity = 12;
    const price = 1;

    const Factory = await ethers.getContractFactory(contractName);

    const contract = await Factory.deploy(capacity, price);
    await contract.waitForDeployment();

    const deployment = contract.deploymentTransaction();
    const deploymentReceipt = await deployment.wait();

    const grant = await contract.connect(owner).grantCredits(studentA.address, 3);
    await grant.wait();

    const booking = await contract.connect(studentA).book(1);
    const bookingReceipt = await booking.wait();

    const deploymentGas = Number(deploymentReceipt.gasUsed);
    const bookingGas = Number(bookingReceipt.gasUsed);

    console.log(contractName);
    console.log("Owner:", owner.address);
    console.log("Student A:", studentA.address);
    console.log("Capacity:", capacity);
    console.log("Unit price:", price);
    console.log("Deployment gas:", deploymentGas);
    console.log("Booking gas:", bookingGas);
    console.log("Deployment hash:", deploymentReceipt.hash);
    console.log("Booking hash:", bookingReceipt.hash);
    console.log("");

    return bookingGas;
}

async function main() {
    const baselineGas = await measureGas("WorkshopBooking");
    const immutableGas = await measureGas("WorkshopBookingImmutable");

    const difference = Math.abs(immutableGas - baselineGas);
    const percentage = (immutableGas - baselineGas) / baselineGas * 100;

    console.log("GAS COMPARISON");
    console.log("Baseline:", baselineGas);
    console.log("Immutable:", immutableGas);
    console.log("Absolute difference:", difference);
    console.log("Percentage change:", percentage.toFixed(2) + "%");
}

main().catch(function (error) {
    console.error(error);
    process.exitCode = 1;
});
