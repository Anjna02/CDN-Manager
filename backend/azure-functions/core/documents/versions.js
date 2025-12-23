// backend/functions/documents/versions.js
const query = {
  query: "SELECT * FROM c WHERE c.documentId = @docId ORDER BY c.version DESC",
  parameters: [{ name: "@docId", value: req.query.documentId }]
};

const { resources } = await versions.items.query(query).fetchAll();

context.res = { status: 200, body: resources };
