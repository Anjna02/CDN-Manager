require("dotenv").config();

const { BlobServiceClient } = require("@azure/storage-blob");

const service = BlobServiceClient.fromConnectionString(
  process.env.AZURE_STORAGE_CONNECTION
);

async function seed() {
  const containerName = "documents";
  const container = service.getContainerClient(containerName);

  const exists = await container.exists();

  if (!exists) {
    await container.create();
    console.log(`✅ Blob container '${containerName}' created`);
  } else {
    console.log(`ℹ️ Blob container '${containerName}' already exists`);
  }
}

seed().catch(err => {
  console.error("❌ Blob seed failed:", err.message);
  process.exit(1);
});
