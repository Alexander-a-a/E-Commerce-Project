const { Op } = require("sequelize");
class UserService {
  constructor(db, roleService) {
    this.Users = db.Users;
    this.Roles = db.Roles;
    this.Membership = db.Membership;
    this.bcrypt = require("bcrypt");
    this.roleService = roleService;
  }

  async create(payload) {
    if (!payload) {
      const err = new Error("Payload is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const {
      firstname,
      lastname,
      username,
      email,
      password,
      address,
      telephone,
    } = payload;

    const firstNameNorm = (firstname || "").trim();

    const lastNameNorm = (lastname || "").trim();

    const userNameNorm = (username || "").trim();

    const emailNorm = (email || "").trim().toLowerCase();

    const passwordNorm = (password || "").trim();

    const addressNorm = (address || "").trim();

    const telephoneNorm = (telephone || "").trim();

    if (!firstNameNorm) {
      const err = new Error("Firstname is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!lastNameNorm) {
      const err = new Error("Lastname is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!userNameNorm) {
      const err = new Error("Username is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!emailNorm) {
      const err = new Error("Email is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(emailNorm)) {
      const err = new Error("Invalid email format");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    // Check both username and email are unique
    const existing = await this.Users.findOne({
      where: {
        [Op.or]: [{ email: emailNorm }, { username: userNameNorm }],
      },
    });

    if (existing) {
      if (existing.email === emailNorm) {
        const err = new Error("Email already in use");
        err.httpStatus = 400;
        err.code = "APP_BAD_REQUEST";
        throw err;
      }

      if (existing.username === userNameNorm) {
        const err = new Error("Username already in use");
        err.httpStatus = 400;
        err.code = "APP_BAD_REQUEST";
        throw err;
      }
    }

    if (!passwordNorm) {
      const err = new Error("Password is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!addressNorm) {
      const err = new Error("Address is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!telephoneNorm) {
      const err = new Error("Telephone is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (passwordNorm.length < 8) {
      const err = new Error("Password must be at least 8 characters");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    let rounds; 

    if (process.env.BCRYPT_ROUNDS !== undefined) {
      const parsed = Number(process.env.BCRYPT_ROUNDS);
    

      if (!Number.isInteger(parsed) || parsed < 8) {
        const err = new Error("Server misconfig: BCRYPT_ROUNDS");
        err.httpStatus = 500;
        err.code = "APP_INTERNAL";
        throw err;
      }

      rounds = parsed;
    } else {
      rounds = 10;
    }

    const hashStr = await this.bcrypt.hash(passwordNorm, rounds);

    const userRole = await this.Roles.findOne({
      where: { name: "User" },
    });

    if (!userRole) {
      const err = new Error("Default role 'User' not found");
      err.httpStatus = 500;
      err.code = "APP_INTERNAL";
      throw err;
    }

    const bronze = await this.Membership.findOne({
      where: { level: "Bronze" },
    });

    try {
      const newUser = await this.Users.create({
        firstname: firstNameNorm,
        lastname: lastNameNorm,
        username: userNameNorm,
        email: emailNorm,
        password: hashStr,
        address: addressNorm,
        telephone: telephoneNorm,
        roleId: userRole.id,
        membershipId: bronze ? bronze.id : null,
      });

      const safeUser = await this.Users.findOne({
        where: { id: newUser.id },
        attributes: {
          exclude: ['password']
        }
      });


      return safeUser;

    } catch (err) {
      err.httpStatus = err.httpStatus || 500;
      err.code = err.code || "APP_INTERNAL";
      throw err;
    }
  }

  async getAllUsers() {
    const users = await this.Users.findAll({
      attributes: {
        exclude: ["password"],
      },
    });
    return users;
  }

  async getUserById(userId) {
    if (!userId) {
      const err = new Error("UserId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }


    const userIdNorm = Number(userId);

    if (!Number.isInteger(userIdNorm) || userIdNorm <= 0) {
      const err = new Error("UserId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const user = await this.Users.findOne({
      where: { id: userIdNorm },
      attributes: {
        exclude: ["password"],
      },
    });

    if (!user) {
      const err = new Error("No user found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    return user;
  }

  async updateUser(userId, payload) {
    if (!userId) {
      const err = new Error("UserId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!payload) {
      const err = new Error("Payload is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }


    const userIdNorm = Number(userId);

    if (!Number.isInteger(userIdNorm) || userIdNorm <= 0) {
      const err = new Error("UserId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const existingUser = await this.Users.findOne({
      where: { id: userIdNorm },
    });

    if (!existingUser) {
      const err = new Error("No user found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const { firstname, lastname, username, email, address, telephone } =
      payload;

    const firstNameNorm = (firstname || "").trim();

    const lastNameNorm = (lastname || "").trim();

    const userNameNorm = (username || "").trim();

    const emailNorm = (email || "").trim().toLowerCase();

    const addressNorm = (address || "").trim();

    const telephoneNorm = (telephone || "").trim();

    const uniqueUser = await this.Users.findOne({
      where: {
        [Op.or]: [{ email: emailNorm }, { username: userNameNorm }],
        id: { [Op.ne]: userIdNorm },
      },
    });

    if (uniqueUser) {
      const err = new Error("Username or Email taken");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!firstNameNorm) {
      const err = new Error("Firstname is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!lastNameNorm) {
      const err = new Error("Lastname is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!userNameNorm) {
      const err = new Error("Username is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!emailNorm) {
      const err = new Error("Email is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(emailNorm)) {
      const err = new Error("Invalid email format");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!addressNorm) {
      const err = new Error("Address is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!telephoneNorm) {
      const err = new Error("Telephone is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    try {
      await existingUser.update({
        firstname: firstNameNorm,
        lastname: lastNameNorm,
        username: userNameNorm,
        email: emailNorm,
        address: addressNorm,
        telephone: telephoneNorm,
    });

    } catch (err) {
      err.httpStatus = err.httpStatus || 500;
      err.code = err.code || "APP_INTERNAL";
      throw err;
    }


    const updatedUser = await this.Users.findOne({
      where: { id: userIdNorm },
      attributes: {
        exclude: ["password"],
      },
    });

    return updatedUser;
  }

  async deleteUser(userId) {
    if (!userId) {
      const err = new Error("UserId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }


    const userIdNorm = Number(userId);

    if (!Number.isInteger(userIdNorm) || userIdNorm <= 0) {
      const err = new Error("UserId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }


    const existingUser = await this.Users.findOne({
      where: { id: userIdNorm },
    });

    if (!existingUser) {
      const err = new Error("No user found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    await this.Users.destroy({
      where: { id: userIdNorm },
    });

    return { deleted: true };
  }

  async changeRoles(userId, roleId) {
    if (!userId) {
      const err = new Error("UserId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!roleId) {
      const err = new Error("RoleId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const roleIdNorm = Number(roleId);

    if (!Number.isInteger(roleIdNorm) || roleIdNorm <= 0) {
      const err = new Error("RoleId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const userIdNorm = Number(userId);

    if (!Number.isInteger(userIdNorm) || userIdNorm <= 0) {
      const err = new Error("UserId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const existingUser = await this.Users.findOne({
      where: { id: userIdNorm },
    });

    if (!existingUser) {
      const err = new Error("No user found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const existingRole = await this.Roles.findOne({
      where: { id: roleIdNorm }
    });

    if (!existingRole) {
      const err = new Error("No role found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    await existingUser.update({ roleId: roleIdNorm });


    const updatedUser = await this.Users.findOne({
      where: { id: userIdNorm },
      attributes: {
        exclude: ["password"],
      },
    });

    return updatedUser;
  }


  async changeUserRoles(userId, roleName) {
    if (!userId) {
      const err = new Error("UserId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const userIdNorm = Number(userId);

    if (!Number.isInteger(userIdNorm) || userIdNorm <= 0) {
      const err = new Error("UserId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const roleNameNorm = (roleName || "").trim();

    if (!roleNameNorm) {
      const err = new Error("RoleName is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const user = await this.Users.findOne({
      where: { id: userIdNorm }
    });

    if (!user) {
      const err = new Error("User not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const role = await this.roleService.getRoleByName(roleNameNorm);

    user.roleId = role.id;
    await user.save();

    const { password, ...userWithoutPassword } = user.toJSON();
    return userWithoutPassword;
  }
}

module.exports = UserService;
