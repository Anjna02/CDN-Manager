const { authorize } = require("../../utils/auth");
const { getContainer } = require("../../utils/blob");
const { documents, folders } = require("../../utils/db");
const { logEvent } = require("../../utils/audit");
const { hasAccess } = require("../../utils/permissions");
module.exports = async function (context, req) {
  try {
    const user = await authorize(["ADMIN", "REVIEWER", "VIEWER"])(req, context);

    const fileId = req.query.fileId;
    if (!fileId) {
      context.res = { status: 400, body: "fileId is required" };
      return;
    }

    // Fetch document
    const { resource: doc } = await documents.item(fileId, fileId).read();
    if (!doc) {
      context.res = { status: 404, body: "Document not found" };
      return;
    }

    // Fetch folder
    const { resource: folder } = await folders
      .item(doc.folderId, doc.folderId)
      .read();

    if (!folder) {
      context.res = { status: 404, body: "Folder not found" };
      return;
    }

    // Access control
    if (!hasAccess(folder, user.role, "READ")) {
      context.res = { status: 403, body: "No read access" };
      return;
    }

    // Generate SAS
    const container = getContainer();
    const blob = container.getBlockBlobClient(doc.blobName);

    const sasUrl = await blob.generateSasUrl({
      permissions: "r",
      expiresOn: new Date(Date.now() + 5 * 60 * 1000)
    });

    await logEvent({
      event: "DOWNLOAD",
      userId: user.userId,
      role: user.role,
      resourceId: doc.id,
      context
    });

    context.res = {
      status: 200,
      body: { url: sasUrl }
    };
  } catch (err) {
    context.log.error(err);
    context.res = {
      status: err.statusCode || 500,
      body: "Failed to generate download link"
    };
  }
};
