const { expect } = require("chai");
const { ethers } = require("hardhat");


describe("NftCollection", function () {
  let Nft, nft, owner, alice, bob, operator;
  const NAME = "MyNFT";
  const SYMBOL = "MNFT";
  const BASE_URI = "https://example.com/metadata/";
  const MAX_SUPPLY = 5;

  beforeEach(async function () {
    [owner, alice, bob, operator] = await ethers.getSigners();
    Nft = await ethers.getContractFactory("NftCollection");
    nft = await Nft.deploy(NAME, SYMBOL, BASE_URI, MAX_SUPPLY);
    await nft.deployed();
  });

  it("deploys with correct initial values", async function () {
    expect(await nft.name()).to.equal(NAME);
    expect(await nft.symbol()).to.equal(SYMBOL);
    expect(await nft.maxSupply()).to.equal(MAX_SUPPLY);
    expect(await nft.totalSupply()).to.equal(0);
  });

  it("owner can mint a token", async function () {
    await expect(nft.mintTo(alice.address, 1))
      .to.emit(nft, "Minted")
      .withArgs(alice.address, 1);

    expect(await nft.ownerOf(1)).to.equal(alice.address);
    expect(await nft.balanceOf(alice.address)).to.equal(1);
  });

  it("non-owner cannot mint", async function () {
    await expect(nft.connect(alice).mintTo(bob.address, 1))
      .to.be.revertedWith("Ownable: caller is not the owner");
  });

  it("cannot mint to zero address", async function () {
    await expect(nft.mintTo(ethers.constants.AddressZero, 1))
      .to.be.revertedWith("mint to zero address");
  });

  it("cannot double mint same tokenId", async function () {
    await nft.mintTo(alice.address, 1);
    await expect(nft.mintTo(bob.address, 1))
      .to.be.revertedWith("token already minted");
  });

  it("cannot mint beyond max supply", async function () {
    for (let i = 1; i <= MAX_SUPPLY; i++) {
      await nft.mintTo(alice.address, i);
    }

    await expect(nft.mintAuto(bob.address))
      .to.be.revertedWith("max supply reached");
  });

  it("can transfer token after mint", async function () {
    await nft.mintTo(alice.address, 1);

    await expect(
      nft.connect(alice).transferFrom(alice.address, bob.address, 1)
    )
      .to.emit(nft, "Transfer")
      .withArgs(alice.address, bob.address, 1);

    expect(await nft.ownerOf(1)).to.equal(bob.address);
  });

  it("unauthorized user cannot transfer", async function () {
    await nft.mintTo(alice.address, 1);

    await expect(
      nft.connect(bob).transferFrom(alice.address, bob.address, 1)
    ).to.be.reverted;
  });

  it("approve works and approved user can transfer", async function () {
    await nft.mintTo(alice.address, 1);

    await nft.connect(alice).approve(bob.address, 1);

    await nft.connect(bob).transferFrom(alice.address, bob.address, 1);

    expect(await nft.ownerOf(1)).to.equal(bob.address);
  });

  it("operator approval works", async function () {
    await nft.mintTo(alice.address, 1);
    await nft.mintTo(alice.address, 2);

    await nft.connect(alice).setApprovalForAll(operator.address, true);

    await nft.connect(operator).transferFrom(alice.address, bob.address, 1);
    await nft.connect(operator).transferFrom(alice.address, bob.address, 2);

    expect(await nft.balanceOf(bob.address)).to.equal(2);
  });

  it("pausing stops minting", async function () {
    await nft.pause();

    await expect(nft.mintTo(alice.address, 1))
      .to.be.revertedWith("Pausable: paused");

    await nft.unpause();

    await nft.mintTo(alice.address, 1);
  });

  it("burn works correctly", async function () {
    await nft.mintTo(alice.address, 1);

    await nft.connect(alice).burn(1);

    await expect(nft.ownerOf(1)).to.be.reverted;
    expect(await nft.totalSupply()).to.equal(0);
  });

  it("gas check for mint + transfer", async function () {
    const GAS_LIMIT = 200_000;

    const mintTx = await nft.mintTo(alice.address, 1);
    const mintGas = (await mintTx.wait()).gasUsed.toNumber();

    const transferTx = await nft
      .connect(alice)
      .transferFrom(alice.address, bob.address, 1);
    const transferGas = (await transferTx.wait()).gasUsed.toNumber();

    expect(mintGas + transferGas).to.be.lessThan(GAS_LIMIT);
  });
});
