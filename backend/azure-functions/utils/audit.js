// backend/utils/audit.js
module.exports.logEvent = async function ({
  event,
  userId,
  role,
  resourceId,
  context
}) {
  context.log(JSON.stringify({
    event,
    userId,
    role,
    resourceId,
    timestamp: new Date().toISOString()
  }));
};
