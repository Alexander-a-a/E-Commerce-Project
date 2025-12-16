var express = require('express');
var router = express.Router();
const isAdmin = require("../middleware/isAdmin");
const db = require("../models");
const UserService = require("../services/UserService");
const RoleService = require("../services/RoleService");

const roleService = new RoleService(db);
const userService = new UserService(db, roleService);



/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users
 *     description: Returns all registered users. Only Admin users can access this endpoint.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users found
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
 *                       example: Users found
 *                     users:
 *                       type: array
 *                       items:
 *                         type: object
 *                         description: A user object without password
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can view users
 */
// Get all users
router.get("/", isAdmin, async function (req, res, next) {
  try {
    const users = await userService.getAllUsers();

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Users found",
        users: users,
      },
    });
  } catch (err) {
    next(err);
  }
});



/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get a user by ID
 *     description: Returns a single user. Only Admin users can access this endpoint.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     responses:
 *       200:
 *         description: User found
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
 *                       example: User found
 *                     user:
 *                       type: object
 *                       description: The user object without password
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can view users
 *       404:
 *         description: User not found
 */
// Get specific user
router.get('/:id', isAdmin, async function(req, res, next) {
  try {
    const user = await userService.getUserById(req.params.id);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "User found",
        user: user,
      },
    });
  } catch (err) {
    next(err);
  }
});



/**
 * @swagger
 * /users/{id}:
 *   put:
 *     summary: Update the user role
 *     description: Change the role of a user (e.g. from User to Admin). Only Admin users can access this endpoint.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - roleName
 *             properties:
 *               roleName:
 *                 type: string
 *                 description: New role name for the user
 *                 example: Admin
 *     responses:
 *       200:
 *         description: User role updated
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
 *                       example: User role updated
 *                     user:
 *                       type: object
 *                       description: The updated user object
 *       400:
 *         description: Validation error or invalid role name
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can update user roles
 *       404:
 *         description: User or role not found
 */
// Update the user role
router.put('/:id', isAdmin, async function(req, res, next) {
  try {
    const { roleName } = req.body;

    const updatedUser = await userService.changeUserRoles(req.params.id, roleName);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "User role updated",
        user: updatedUser,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
