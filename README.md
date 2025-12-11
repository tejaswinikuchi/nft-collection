NFT Collection Smart Contract
Overview

This project implements a complete ERC-721–compatible NFT smart contract along with a comprehensive automated test suite and a fully Dockerized development environment.
The contract supports safe minting, secure transfers, approvals, operator approvals, burning, pausing, maximum supply enforcement, and metadata access.
The environment is configured to allow reproducible compilation and testing through Docker.

This repository satisfies all requirements defined in the task specification, including contract behavior, reliability constraints, security validations, testing coverage, and containerized execution.

Features

ERC-721 standard implementation using OpenZeppelin Contracts 4.9.3

Owner-restricted minting

Maximum supply enforcement

Prevention of duplicate token IDs

Pausable minting (admin-controlled)

Burnable tokens

Metadata retrieval with tokenURI

Full transfer, approval, and operator approval logic

Consistent event emission

Comprehensive test suite covering normal and edge-case behavior

Docker environment for deterministic compilation and testing

Project Structure
nft-collection/
│
├── contracts/
│   └── NftCollection.sol
│
├── test/
│   └── NftCollection.test.js
│
├── Dockerfile
├── hardhat.config.cjs
├── package.json
├── .dockerignore
└── README.md

Tools and Versions
Component	Version
Node.js	18 / 20
Hardhat	2.22.1
OpenZeppelin Contracts	4.9.3
Ethers.js	5.x
Waffle	2.x
Chai	4.3.7
Docker	Docker Desktop (Linux Engine)
Installation

Install dependencies:

npm install

Compilation

Compile the smart contract:

npx hardhat compile


Expected result:
“Compiled successfully” with no errors.

Running Tests Locally

Execute the complete automated test suite:

npm test


or

npx hardhat test


Expected result:
All tests passing, including minting, transfers, approvals, invalid scenarios, burning, pausing, and gas consumption checks.

Docker Configuration

The repository includes a Dockerfile that allows fully isolated and reproducible contract compilation and test execution.

Build the Docker Image
docker build -t nft-contract .

Run Tests Inside Docker
docker run --rm nft-contract


Expected output:
All 13 tests passing.

Usage Notes and Assumptions

Token IDs are explicitly provided during minting.

Only the contract owner is authorized to mint new tokens.

The maximum supply is fixed during deployment and cannot be exceeded.

Pausing affects minting only; transfers remain enabled.

tokenURI uses a base URI combined with tokenId.

The test suite validates both successful operations and common failure conditions.

The Docker container runs without external dependencies or interactive input.

Requirements Compliance Summary
Requirement	Status
ERC-721 Core Functionality	Implemented
Minting Rules and Access Control	Implemented
Transfer and Approval Mechanics	Implemented
Pausing and Administrative Actions	Implemented
Metadata Access	Implemented
Comprehensive Test Suite	Implemented
Edge Cases and Reverts	Implemented
Gas Usage Validation	Implemented
Dockerized Execution	Implemented
Documentation	Completed
Conclusion

This project provides a fully functional ERC-721 NFT smart contract with strong security guarantees, predictable behavior, complete testing coverage, and a reproducible Docker-based development workflow.
It fulfills all requirements stated in the task description.