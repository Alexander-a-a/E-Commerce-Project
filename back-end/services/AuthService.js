class AuthService {
    constructor(db) {
        this.Users = db.Users;
        this.userService = this.userService;
        this.bcrypt = require("bcrypt");
        this.jwt = require("jsonwebtoken");
        this.jwtSecret = process.env.JWT_SECRET;
        this.jwtExpiresIn = process.env.JWT_EXPIRES_IN || '2h';

        if (!this.jwtSecret) {
            throw new Error('JWT_SECRET missing!');
        }
    }

    async register(payload) {

        if (!payload) {
        const err = new Error("Payload is required!");
        err.httpStatus = 400;
        err.code = "APP_BAD_REQUEST";
        throw err;
        }

        const newUser = await this.userService.create(payload)

        const token = this.jwt.sign(newUser.id, newUser.roleId);

    }

    async login(payload) {

        if (!payload) {
        const err = new Error("Payload is required!");
        err.httpStatus = 400;
        err.code = "APP_BAD_REQUEST";
        throw err;
        }

    }


}

module.exports = AuthService;