const jwt = require("jsonwebtoken");

async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.id,
      roleId: decoded.roleId,
      name: decoded.roleName,
    };

    return next();
  } catch (e) {
    return next()
  }
}

module.exports = optionalAuth;