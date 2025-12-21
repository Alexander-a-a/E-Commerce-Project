var express = require("express");
var router = express.Router();
const isAdmin = require("../middleware/isAdmin");
const db = require('../models');
const MembershipService = require('../services/MembershipService');
const RoleService = require('../services/RoleService');
const UserService = require('../services/UserService');
const InitService = require('../services/InitService');

const membershipService = new MembershipService(db);
const roleService = new RoleService(db);
const userService = new UserService(db);
const initService = new InitService(db, membershipService, roleService, userService);


/**
 * @swagger
 * /init:
 *   post:
 *     summary: Initialize and seed the database
 *     description: |
 *       Populates the database with:
 *       - Default roles
 *       - Membership levels
 *       - Initial Admin user
 *       - Products imported from the Noroff API
 *
 *       This endpoint should only be called **once** on a fresh database.
 *       Only Admin users can access this endpoint.
 *     tags: [Init]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Database seeded successfully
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
 *                       example: Data seeded
 *                     data:
 *                       type: object
 *                       description: Additional information about the seeding
 *                       properties:
 *                         result:
 *                           type: string
 *                           example: Database seeded
 *                         adminId:
 *                           type: integer
 *                           example: 1
 *       400:
 *         description: Database already initialized
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can initialize the database
 *       500:
 *         description: Error while seeding the database
 */


router.post("/", isAdmin, async function (req, res, next) {
  try {
    const result = await initService.init();

    if (result && result.result === "Database already initialized") {
      return res.status(400).json({
        status: "error",
        statuscode: 400,
        data: {
          result: "Database already initialized"
        }
      });
    }

    return res.status(200).json({
        status: 'success',
        statuscode: 200,
        data: {
          result: "Data seeded",
          data: result
        }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
