const handler = require("../core/documents/download");

module.exports = async function (context, req) {
  return handler(context, req);
};
