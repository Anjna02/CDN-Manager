// backend/utils/blob.js
const { BlobServiceClient } = require("@azure/storage-blob");

const blobService = BlobServiceClient.fromConnectionString(
  process.env.AZURE_STORAGE_CONNECTION
);

function getContainer() {
  return blobService.getContainerClient("documents");
}

module.exports = { getContainer };
