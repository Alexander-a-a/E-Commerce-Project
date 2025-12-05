const jwt = require("jsonwebtoken");

async function isAdmin(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    const err = new Error("Authorization header missing or invalid");
    err.httpStatus = 401;
    err.code = "APP_UNAUTHORIZED";
    return next(err);
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.id,
      roleId: decoded.roleId,
      name: decoded.roleName,
    };

    if (decoded.roleName !== "Admin") {
      const err = new Error("Forbidden: Admins only");
      err.httpStatus = 403;
      err.code = "APP_FORBIDDEN";
      return next(err);
    }

    return next();
  } catch (e) {
    const err = new Error("Invalid or expired token");
    err.httpStatus = 401;
    err.code = "APP_UNAUTHORIZED";
    return next(err);
  }
}

module.exports = isAdmin;
