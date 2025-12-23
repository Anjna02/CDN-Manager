const jwt = require("jsonwebtoken");
const { logEvent } = require("../../utils/audit");

module.exports = async function (context, req) {
  let body;

  // ✅ Azure Functions safe body handling
  if (req.rawBody) {
    try {
      body = JSON.parse(req.rawBody);
    } catch {
      context.res = {
        status: 400,
        body: { error: "Invalid JSON body" }
      };
      return;
    }
  } else {
    body = req.body;
  }

  if (!body || typeof body !== "object") {
    context.res = {
      status: 400,
      body: { error: "Invalid request body" }
    };
    return;
  }

  const { username } = body;

  if (!username) {
    context.res = {
      status: 400,
      body: { error: "username is required" }
    };
    return;
  }

  const normalized = username.toLowerCase();

  const role =
    normalized === "admin"
      ? "ADMIN"
      : normalized === "reviewer"
      ? "REVIEWER"
      : "VIEWER";

  const token = jwt.sign(
    { userId: normalized, role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  await logEvent({
    event: "LOGIN",
    userId: normalized,
    role,
    context
  });

  context.res = {
    status: 200,
    body: { token, role }
  };
};
