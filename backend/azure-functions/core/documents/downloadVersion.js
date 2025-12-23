// backend/functions/documents/downloadVersion.js
const version = await versions
  .item(req.query.versionId, req.query.versionId)
  .read();

const blob = getContainer().getBlockBlobClient(version.resource.blobName);

const url = await blob.generateSasUrl({
  permissions: "r",
  expiresOn: new Date(Date.now() + 5 * 60 * 1000)
});

context.res = { status: 200, body: { url } };
