// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

contract NftCollection is ERC721, Ownable, Pausable {
    uint256 public immutable maxSupply;
    uint256 public totalSupply;
    string private _baseTokenURI;

    event Minted(address indexed to, uint256 indexed tokenId);
    event Burned(address indexed from, uint256 indexed tokenId);
    event BaseURIChanged(string newBaseURI);

    constructor(
        string memory name_,
        string memory symbol_,
        string memory baseURI_,
        uint256 maxSupply_
    ) ERC721(name_, symbol_) {
        require(maxSupply_ > 0, "maxSupply must be > 0");
        maxSupply = maxSupply_;
        _baseTokenURI = baseURI_;
    }

    modifier validTokenId(uint256 tokenId) {
        require(tokenId > 0 && tokenId <= maxSupply, "tokenId out of range");
        _;
    }

    function mintTo(address to, uint256 tokenId)
        external
        onlyOwner
        whenNotPaused
        validTokenId(tokenId)
    {
        require(to != address(0), "mint to zero address");
        require(!_exists(tokenId), "token already minted");

        _safeMint(to, tokenId);
        totalSupply += 1;

        emit Minted(to, tokenId);
    }

    function mintAuto(address to) external onlyOwner whenNotPaused {
        require(to != address(0), "mint to zero address");
        require(totalSupply < maxSupply, "max supply reached");

        for (uint256 id = 1; id <= maxSupply; id++) {
            if (!_exists(id)) {
                _safeMint(to, id);
                totalSupply += 1;
                emit Minted(to, id);
                return;
            }
        }

        revert("no more token ids available");
    }

    function burn(uint256 tokenId) external validTokenId(tokenId) {
        address owner = ownerOf(tokenId);
        require(
            msg.sender == owner || msg.sender == this.owner(),
            "not owner or contract owner"
        );

        _burn(tokenId);
        totalSupply -= 1;

        emit Burned(owner, tokenId);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function setBaseURI(string memory baseURI_) external onlyOwner {
        _baseTokenURI = baseURI_;
        emit BaseURIChanged(baseURI_);
    }

    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override
        validTokenId(tokenId)
        returns (string memory)
    {
        require(_exists(tokenId), "token does not exist");
        return super.tokenURI(tokenId);
    }
}
