// backend/functions/documents/list.js
const { documents } = require("../../utils/db");

const query = {
  query: "SELECT * FROM c WHERE c.folderId = @folderId",
  parameters: [{ name: "@folderId", value: req.query.folderId }]
};

const { resources } = await documents.items.query(query).fetchAll();

context.res = {
  status: 200,
  body: resources
};
