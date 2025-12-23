// backend/utils/db.js
const { CosmosClient } = require("@azure/cosmos");

const client = new CosmosClient({
  endpoint: process.env.COSMOS_ENDPOINT,
  key: process.env.COSMOS_KEY
});

const database = client.database("vdr");
const documents = database.container("documents");
const folders = database.container("folders");
const versions = database.container("documentVersions");

module.exports = { documents, folders, versions };
