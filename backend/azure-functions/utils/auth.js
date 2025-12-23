// backend/utils/auth.js
const jwt = require("jsonwebtoken");
const { logEvent } = require("./audit");

function authorize(allowedRoles = []) {
  return async (req, context) => {
    const authHeader = req.headers?.authorization;

    if (!authHeader) {
      const err = new Error("Unauthorized");
      err.statusCode = 401;
      throw err;
    }

    const token = authHeader.split(" ")[1];
    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      const err = new Error("Invalid token");
      err.statusCode = 401;
      throw err;
    }

    if (!allowedRoles.includes(decoded.role)) {
      await logEvent({
        event: "ACCESS_DENIED",
        userId: decoded.userId,
        role: decoded.role,
        context
      });

      const err = new Error("Forbidden");
      err.statusCode = 403;
      throw err;
    }

    return decoded; // caller assigns to `user`
  };
}

module.exports = { authorize };
