var express = require("express");
var router = express.Router();
const db = require("../models");
const UserService = require("../services/UserService");
const AuthService = require("../services/AuthService");
const userService = new UserService(db);
const authService = new AuthService(db, userService);

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication and registration
 */

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login a user
 *     description: Login with either username + password or email + password and receive a JWT token.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 example: user123
 *               email:
 *                 type: string
 *                 format: email
 *                 example: johndoe@email.com
 *               password:
 *                 type: string
 *                 example: P@ssword2023
 *             description: Provide either username or email together with password.
 *     responses:
 *       200:
 *         description: Successful login
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     result:
 *                       type: string
 *                       example: You are logged in
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     email:
 *                       type: string
 *                       example: johndoe@email.com
 *                     username:
 *                       type: string
 *                       example: user123
 *                     roleName:
 *                       type: string
 *                       description: Name of the user role
 *                       example: Admin
 *                     token:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                     tokenType:
 *                       type: string
 *                       example: Bearer
 *                     expiresIn:
 *                       type: string
 *                       example: 2h
 *       400:
 *         description: Missing or invalid login details
 *       401:
 *         description: Invalid credentials
 */

router.post("/login", async function (req, res, next) {
  try {
    const { user, token, tokenType, expiresIn } = await authService.login(
      req.body
    );

    const role = await db.Roles.findByPk(user.roleId);
    const roleName = role?.name || null;

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "You are logged in",
        id: user.id,
        email: user.email,
        username: user.username,
        roleName,
        token,
        tokenType,
        expiresIn,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     description: Create a new user account and receive a JWT token.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstname
 *               - lastname
 *               - username
 *               - email
 *               - password
 *               - address
 *               - telephone
 *             properties:
 *               firstname:
 *                 type: string
 *                 example: John
 *               lastname:
 *                 type: string
 *                 example: Doe
 *               username:
 *                 type: string
 *                 example: user123
 *               email:
 *                 type: string
 *                 format: email
 *                 example: johndoe@email.com
 *               password:
 *                 type: string
 *                 example: P@ssword2023
 *               address:
 *                 type: string
 *                 example: 123 Street, City
 *               telephone:
 *                 type: string
 *                 example: 123456789
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 201
 *                 data:
 *                   type: object
 *                   properties:
 *                     result:
 *                       type: string
 *                       example: Signed up
 *                     user:
 *                       type: object
 *                       description: The created user (without password)
 *                     token:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                     tokenType:
 *                       type: string
 *                       example: Bearer
 *                     expiresIn:
 *                       type: string
 *                       example: 2h
 *       400:
 *         description: Validation error or missing fields
 *       409:
 *         description: Username or email already exists
 */

router.post("/register", async function (req, res, next) {
  try {
    const { user, token, tokenType, expiresIn } = await authService.signup(
      req.body
    );

    return res.status(201).json({
      status: "success",
      statuscode: 201,
      data: {
        result: "Signed up",
        user,
        token,
        tokenType,
        expiresIn,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
