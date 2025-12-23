// backend/utils/seed-root-folder.js
require("dotenv").config();

const { CosmosClient } = require("@azure/cosmos");

if (!process.env.COSMOS_ENDPOINT || !process.env.COSMOS_KEY) {
  console.error("❌ COSMOS env vars missing");
  process.exit(1);
}

const client = new CosmosClient({
  endpoint: process.env.COSMOS_ENDPOINT,
  key: process.env.COSMOS_KEY
});

async function seed() {
  // 1️⃣ Ensure database exists
  const { database } = await client.databases.createIfNotExists({
    id: "vdr"
  });

  // 2️⃣ Ensure containers exist
  const { container: folders } =
    await database.containers.createIfNotExists({
      id: "folders",
      partitionKey: "/id"
    });

  const rootFolder = {
    id: "root",
    name: "Root",
    parentId: null,
    permissions: [
      { role: "ADMIN", access: ["READ", "WRITE", "MANAGE"] },
      { role: "REVIEWER", access: ["READ"] },
      { role: "VIEWER", access: ["READ"] }
    ],
    createdAt: new Date().toISOString()
  };

  try {
    await folders.items.create(rootFolder);
    console.log("✅ Root folder created");
  } catch (err) {
    if (err.code === 409) {
      console.log("ℹ️ Root folder already exists");
    } else {
      throw err;
    }
  }
}

seed().catch(err => {
  console.error("❌ Seed failed:", err.message);
  process.exit(1);
});
