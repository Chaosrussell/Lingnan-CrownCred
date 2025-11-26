// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/token/ERC721/ERC721.sol";
import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/access/Ownable.sol";

/**
 * 改进版 GroupNFT 合约
 * 添加了公共函数来读取 tokenId 计数器，方便前端查询
 */
contract GroupNFT is ERC721, ERC721URIStorage, Ownable {
    uint256 private _tokenIdCounter;

    // Pinata Gateway URL（假设你已经在 Pinata 上存储了 NFT 图片）
    string private baseURI = "https://gateway.pinata.cloud/ipfs/Qm.../"; // 这里替换为你存储图片的 Pinata IPFS 链接

    constructor() ERC721(unicode"优秀学员NFT", "NFT") Ownable() {
        _tokenIdCounter = 0;  // 从0开始
    }

    /**
     * 允许用户铸造 NFT，生成唯一的 tokenId 和 tokenURI
     * 自动使用 msg.sender 作为接收地址
     */
    function safeMint(address to) public {
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;  // 增加 tokenId

        // 自动生成 tokenURI，可以是任何你希望的动态 URL
        string memory uri = string(abi.encodePacked(baseURI, uint2str(tokenId), ".json"));

        // 铸造 NFT 并设置 URI
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
    }

    /**
     * 公共函数：获取下一个 tokenId（用于前端显示）
     */
    function getNextTokenId() public view returns (uint256) {
        return _tokenIdCounter;
    }

    /**
     * 公共函数：获取当前已铸造的 NFT 数量
     */
    function getTotalSupply() public view returns (uint256) {
        return _tokenIdCounter;
    }

    // 将数字转换为字符串
    function uint2str(uint256 _i) internal pure returns (string memory _uintAsString) {
        if (_i == 0) {
            return "0";
        }
        uint256 j = _i;
        uint256 len;
        while (j != 0) {
            len++;
            j /= 10;
        }
        bytes memory bstr = new bytes(len);
        uint256 k = len;
        j = _i;
        while (j != 0) {
            bstr[--k] = bytes1(uint8(48 + j % 10));
            j /= 10;
        }
        return string(bstr);
    }

    // 重写 _burn 函数，兼容 ERC721URIStorage
    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }

    // 重写 tokenURI 函数，返回自动生成的 URI
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    // 支持接口检查
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}

