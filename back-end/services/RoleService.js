class RoleService {
  constructor(db) {
    this.Roles = db.Roles;
  }

  async ensureDefaultRoles() {
    const existingAdmin = await this.Roles.findOne({
      where: { name: "Admin" },
    });

    if (!existingAdmin) {
      await this.Roles.create({
        name: "Admin",
      });
    }

    const existingUser = await this.Roles.findOne({
      where: { name: "User" },
    });

    if (!existingUser) {
      await this.Roles.create({
        name: "User",
      });
    }
  }

  async getRoleByName(roleName) {
    if (!roleName) {
      const err = new Error("Rolename is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const roleNameNorm = (roleName || "").trim();

    const role = await this.Roles.findOne({
        where: { name: roleNameNorm }
    });

    if (!role) {
      const err = new Error("Role not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    return role;
  }
}

module.exports = RoleService;
