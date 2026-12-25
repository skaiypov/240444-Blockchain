const { ethers } = require("hardhat");

async function showState(contract, student) {
    console.log("Credits:", Number(await contract.credits(student.address)));
    console.log("Seats:", Number(await contract.seats(student.address)));
    console.log("Total booked:", Number(await contract.totalBooked()));
    console.log("Available seats:", Number(await contract.availableSeats()));
}

async function showTransaction(contract, transaction) {
    const receipt = await transaction.wait();

    console.log("Transaction hash:", receipt.hash);
    console.log("Gas used:", receipt.gasUsed.toString());

    for (const log of receipt.logs) {
        const event = contract.interface.parseLog(log);

        if (event) {
            console.log("Event:", event.name);

            for (const value of event.args) {
                console.log(value.toString());
            }
        }
    }
}

async function main() {
    const accounts = await ethers.getSigners();

    const owner = accounts[0];
    const studentA = accounts[1];
    const studentB = accounts[2];

    const network = await ethers.provider.getNetwork();

    const capacity = 12;
    const price = 1;

    const WorkshopBooking = await ethers.getContractFactory("WorkshopBooking");

    const contract = await WorkshopBooking.deploy(capacity, price);

    await contract.waitForDeployment();

    const deployment = contract.deploymentTransaction();
    const receipt = await deployment.wait();

    console.log("DEPLOYMENT");
    console.log("Chain ID:", network.chainId.toString());
    console.log("Contract address:", await contract.getAddress());
    console.log("Owner:", owner.address);
    console.log("Student A:", studentA.address);
    console.log("Student B:", studentB.address);
    console.log("Capacity:", capacity);
    console.log("Unit price:", price);
    console.log("Deployment hash:", receipt.hash);
    console.log("Deployment gas:", receipt.gasUsed.toString());

    console.log("Deployment receipt:");
    console.log(JSON.stringify(receipt.toJSON(), null, 2));

    console.log("\nINITIAL STATE");
    await showState(contract, studentA);

    console.log("\nSTEP 1: Grant 3 credits");

    const grant = await contract.grantCredits(studentA.address, 3);

    await showTransaction(contract, grant);
    await showState(contract, studentA);

    console.log("\nSTEP 2: Book 2 seats");

    const booking = await contract.connect(studentA).book(2);

    await showTransaction(contract, booking);
    await showState(contract, studentA);

    console.log("\nSTEP 3: Cancel 1 seat");

    const cancellation = await contract.connect(studentA).cancel(1);

    await showTransaction(contract, cancellation);
    await showState(contract, studentA);
}

main().catch(function (error) {
    console.error(error);
    process.exitCode = 1;
});
