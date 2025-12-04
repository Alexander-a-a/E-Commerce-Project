class AuthService {
    constructor(db, userService) {
        this.Users = db.Users;
        this.Roles = db.Roles;
        this.userService = userService;
        this.bcrypt = require("bcrypt");
        this.jwt = require("jsonwebtoken");
        this.jwtSecret = process.env.JWT_SECRET;
        this.jwtExpiresIn = process.env.JWT_EXPIRES_IN || '2h';

        if (!this.jwtSecret) {
            throw new Error('JWT_SECRET missing!');
        }
    }

    async signup(payload) {

        if (!payload) {
            const err = new Error("Payload is required!");
            err.httpStatus = 400;
            err.code = "APP_BAD_REQUEST";
            throw err;
        }

        const newUser = await this.userService.create(payload)

        const role = await this.Roles.findOne({
            where: { id: newUser.roleId }
        });
        const roleName = role ? role.name : 'User';

        const newPayload = { id: newUser.id, roleId: newUser.roleId, roleName }

        const token = this.jwt.sign(newPayload, this.jwtSecret, {
            expiresIn: this.jwtExpiresIn
        });

        const userPlain = newUser.get({ plain: true });
        delete userPlain.password;

        return { user: userPlain, token, tokenType: 'Bearer', expiresIn: this.jwtExpiresIn };

    }

    async login(payload) {

        if (!payload) {
            const err = new Error("Payload is required!");
            err.httpStatus = 400;
            err.code = "APP_BAD_REQUEST";
            throw err;
        }

        const username = payload.username;
        const email = payload.email;
        const password = payload.password;

        const userNameNorm = (username || "").trim();
        const emailNorm = (email || "").trim().toLowerCase();
        const passwordNorm = (password || "").trim();

        if (!userNameNorm && !emailNorm) {
            const err = new Error("Username or Email is required!");
            err.httpStatus = 400;
            err.code = "APP_BAD_REQUEST";
            throw err;
        }

        if (!passwordNorm) {
            const err = new Error("Password is required!");
            err.httpStatus = 400;
            err.code = "APP_BAD_REQUEST";
            throw err;
        }

        let user;

        if (userNameNorm) {
            user = await this.Users.findOne({
            where: { username: userNameNorm },
            include: [{ model: this.Roles }]
            });
        } else {
            user = await this.Users.findOne({
                where: { email: emailNorm },
                include: [{ model: this.Roles }]
            });
        }


        if (!user) {
            const err = new Error("Invalid credentials");
            err.httpStatus = 401;
            err.code = "APP_UNAUTHORIZED";
            throw err;
        }

        const isMatch = await this.bcrypt.compare(passwordNorm, user.password);

        if (!isMatch) {
            const err = new Error("Invalid credentials");
            err.httpStatus = 401;
            err.code = "APP_UNAUTHORIZED";
            throw err;
        }

        const roleName = user.Role ? user.Role.name : 'User';

        const tokenPayload = { id: user.id, roleId: user.roleId, roleName };

        const token = this.jwt.sign(tokenPayload, this.jwtSecret, {
            expiresIn: this.jwtExpiresIn
        });

        const userPlain = user.get({ plain: true });
        delete userPlain.password;

        return {
            user: userPlain,
            token,
            tokenType: 'Bearer',
            expiresIn: this.jwtExpiresIn
        };

    }


}

module.exports = AuthService;