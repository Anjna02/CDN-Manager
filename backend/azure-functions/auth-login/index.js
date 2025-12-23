const handler = require("../core/auth/login");

module.exports = async function (context, req) {
  return handler(context, req);
};
