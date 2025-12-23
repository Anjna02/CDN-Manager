require("dotenv").config();
const { CosmosClient } = require("@azure/cosmos");

const client = new CosmosClient({
  endpoint: process.env.COSMOS_ENDPOINT,
  key: process.env.COSMOS_KEY
});

async function init() {
  const { database } = await client.databases.createIfNotExists({
    id: "vdr"
  });

  await database.containers.createIfNotExists({
    id: "folders",
    partitionKey: "/id"
  });

  await database.containers.createIfNotExists({
    id: "documents",
    partitionKey: "/id"
  });

  await database.containers.createIfNotExists({
    id: "documentVersions",
    partitionKey: "/id"
  });

  console.log("✅ Cosmos DB schema initialized");
}

init().catch(err => {
  console.error("❌ Cosmos init failed:", err.message);
  process.exit(1);
});
