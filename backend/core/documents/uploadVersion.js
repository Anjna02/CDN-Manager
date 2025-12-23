// backend/functions/documents/uploadVersion.js
const { documents, versions } = require("../../utils/db");
const { getContainer } = require("../../utils/blob");
const { v4: uuid } = require("uuid");
const { logEvent } = require("../../utils/audit");

const doc = await documents.item(req.query.documentId, req.query.documentId).read();
const nextVersion = doc.resource.latestVersion + 1;

const blobName = `${uuid()}-v${nextVersion}-${req.query.name}`;
await getContainer()
  .getBlockBlobClient(blobName)
  .upload(req.body, req.body.length);

await versions.items.create({
  id: `${doc.resource.id}_v${nextVersion}`,
  documentId: doc.resource.id,
  version: nextVersion,
  blobName,
  uploadedBy: user.role,
  uploadedAt: new Date().toISOString()
});

doc.resource.latestVersion = nextVersion;
await documents.item(doc.resource.id, doc.resource.id).replace(doc.resource);

await logEvent({
  event: "NEW_VERSION",
  userId: user.userId,
  role: user.role,
  resourceId: doc.resource.id,
  context
});
