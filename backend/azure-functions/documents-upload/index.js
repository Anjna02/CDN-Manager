const handler = require("../core/documents/upload");

module.exports = async function (context, req) {
  return handler(context, req);
};
