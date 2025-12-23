// backend/functions/folders/updatePermissions.js
authorize(["ADMIN"])(req, context);

await folders
  .item(req.query.folderId, req.query.folderId)
  .replace(req.body);

await logEvent({
  event: "PERMISSION_CHANGE",
  userId: user.userId,
  role: user.role,
  resourceId: req.query.folderId,
  context
});
