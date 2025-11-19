// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DonationRegistry {
    struct Donation {
        uint256 id;
        address donor;
        uint256 campaignId;
        uint256 amount;
        string txRef; // id donasi dari backend
        uint256 timestamp;
    }

    uint256 public nextId = 1;
    mapping(uint256 => Donation) public donations;
    event DonationRecorded(uint256 id, address donor, uint256 campaignId, uint256 amount, string txRef);

    function recordDonation(
        address _donor,
        uint256 _campaignId,
        uint256 _amount,
        string memory _txRef
    ) public returns (uint256) {
        donations[nextId] = Donation({
            id: nextId,
            donor: _donor,
            campaignId: _campaignId,
            amount: _amount,
            txRef: _txRef,
            timestamp: block.timestamp
        });

        emit DonationRecorded(nextId, _donor, _campaignId, _amount, _txRef);
        nextId++;
        return nextId - 1;
    }

    function getDonation(uint256 _id) public view returns (Donation memory) {
        return donations[_id];
    }

    function getLatestId() public view returns (uint256) {
        return nextId - 1;
    }
}
