const { Op } = require("sequelize");
class UserService {
  constructor(db) {
    this.Users = db.Users;
    this.Roles = db.Roles;
    this.Membership = db.Membership;
    this.bcrypt = require("bcrypt");
  }

  async create(payload) {
    if (!payload) {
      const err = new Error("Payload is required!");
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

    const rounds = Number(process.env.BCRYPT_ROUNDS) || 10;
    if (!Number.isInteger(rounds) || rounds < 8) {
      const err = new Error("Server misconfig: BCRYPT_ROUNDS");
      err.httpStatus = 500;
      err.code = "APP_INTERNAL";
      throw err;
    }

   
    const hashStr = await this.bcrypt.hash(passwordNorm, rounds);


    const customerRole = await this.Roles.findOne({
      where: { name: 'customer' }
    });

    if (!customerRole) {
      const err = new Error("Default role 'customer' not found");
      err.httpStatus = 500;
      err.code = "APP_INTERNAL";
      throw err;
    }

    const bronze = await this.Membership.findOne({
      where: { level: 'Bronze' }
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
        roleId: customerRole.id,
        membershipId: bronze ? bronze.id : null
      });

      const plainUser = newUser.get({ plain: true });
      delete plainUser.password;
      return plainUser;

    } catch (err) {
      err.httpStatus = err.httpStatus || 500;
      err.code = err.code || 'APP_INTERNAL';
      throw err;
    }
  }


  async getAllUsers() {
    const users = await this.Users.findAll({
      attributes: {
        exclude: ['password']
      }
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


    const user = await this.Users.findOne({
      where: { id: userId },
      attributes: {
        exclude: ['password']
      }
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

    const existingUser = await this.Users.findOne({
      where: { id: userId }
    });

    if (!existingUser) {
      const err = new Error("No user found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const {
      firstname,
      lastname,
      username,
      email,
      address,
      telephone,
    } = payload;

    const firstNameNorm = (firstname || "").trim();

    const lastNameNorm = (lastname || "").trim();

    const userNameNorm = (username || "").trim();

    const emailNorm = (email || "").trim().toLowerCase();

    const addressNorm = (address || "").trim();

    const telephoneNorm = (telephone || "").trim();


    const uniqueUser = await this.Users.findOne({
      where: {
        [Op.or]: [
          { email: emailNorm },
          { username: userNameNorm }
        ],
        id: { [Op.ne]: userId }
      }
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

    await existingUser.update({
      firstname: firstNameNorm,
      lastname: lastNameNorm,
      username: userNameNorm,
      email: emailNorm,
      address: addressNorm,
      telephone: telephoneNorm
    });

    const updatedUser = await this.Users.findOne({
      where: { id: userId },
      attributes: {
        exclude: ['password']
      }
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

    const existingUser = await this.Users.findOne({
      where: { id: userId }
    });

    if (!existingUser) {
      const err = new Error("No user found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }
    

    await this.Users.destroy({
      where: { id: userId }
    });
    return { deleted: true};
  }


}

module.exports = UserService;
