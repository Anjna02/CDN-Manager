// backend/functions/documents/upload.js
const { authorize } = require("../../utils/auth");
const { getContainer } = require("../../utils/blob");
const { documents, folders } = require("../../utils/db");
const { logEvent } = require("../../utils/audit");
const { hasAccess } = require("../../utils/permissions");
const { v4: uuid } = require("uuid");
const path = require("path");

module.exports = async function (context, req) {
  try {
    // Authorize user
    const user = await authorize(["ADMIN"])(req, context);

    if (!req.body || !req.body.length) {
      context.res = { status: 400, body: "File body is required" };
      return;
    }

    const folderId = req.query.folderId || "root";

    // Validate folder access
    const { resource: folder } = await folders
      .item(folderId, folderId)
      .read();
      if (process.env.USE_METADATA_DB === "true") {
        await documents.items.create({
          id: filename,
          fileName: req.query.name,
          ownerId: user.userId,
          createdAt: new Date().toISOString()
        });
      }


    if (!folder) {
      context.res = { status: 404, body: "Folder not found" };
      return;
    }

    if (!hasAccess(folder, user.role, "WRITE")) {
      context.res = { status: 403, body: "No write access" };
      return;
    }

    // Safe filename
    const originalName = req.query.name || "file";
    const safeName = path.basename(originalName);
    const filename = `${uuid()}-${safeName}`;

    // Upload to Blob Storage
    const container = getContainer();
    const blob = container.getBlockBlobClient(filename);

    await blob.upload(req.body, req.body.length);

    // Save document metadata
    await documents.items.create({
      id: filename,
      fileName: safeName,
      blobName: filename,
      ownerId: user.userId,
      folderId,
      version: 1,
      createdAt: new Date().toISOString(),
      createdBy: user.role
    });

    // Audit log
    await logEvent({
      event: "UPLOAD",
      userId: user.userId,
      role: user.role,
      resourceId: filename,
      context
    });

    context.res = {
      status: 200,
      body: {
        message: "File uploaded securely",
        fileId: filename
      }
    };
  } catch (err) {
    context.log.error(err);
    context.res = {
      status: err.statusCode || 500,
      body: err.message || "Upload failed"
    };
  }
};
