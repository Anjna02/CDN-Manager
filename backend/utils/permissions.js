// backend/utils/permissions.js
function hasAccess(folder, role, required) {
  const perm = folder.permissions.find(p => p.role === role);
  return perm && perm.access.includes(required);
}

module.exports = { hasAccess };
