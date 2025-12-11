var express = require('express');
var router = express.Router();
const isAdmin = require("../middleware/isAdmin");
const db = require("../models");
const MembershipService = require("../services/MembershipService");
const membershipService = new MembershipService(db);


/**
 * @swagger
 * /membership:
 *   get:
 *     summary: Get all memberships
 *     description: Returns all membership levels. Only Admin users can access this endpoint.
 *     tags: [Membership]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Memberships found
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
 *                       example: Memberships found
 *                     memberships:
 *                       type: array
 *                       items:
 *                         type: object
 *                         description: A membership object
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can view memberships
 */


// Get all
router.get('/', isAdmin, async function(req, res, next) {
  try {
    const memberships = await membershipService.getAll();

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Memberships found",
        memberships: memberships,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /membership/{id}:
 *   get:
 *     summary: Get a membership by ID
 *     description: Returns a single membership. Only Admin users can access this endpoint.
 *     tags: [Membership]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Membership ID
 *     responses:
 *       200:
 *         description: Membership found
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
 *                       example: Membership found
 *                     membership:
 *                       type: object
 *                       description: The membership object with all its fields.
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can view memberships
 *       404:
 *         description: Membership not found
 */


// Get one by id
router.get('/:id', isAdmin, async function(req, res, next) {
  try {
    const membership = await membershipService.getById(req.params.id);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Membership found",
        membership: membership,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /membership/{id}:
 *   put:
 *     summary: Update a membership
 *     description: Update membership properties such as level and discount percent. Only Admin users can access this endpoint.
 *     tags: [Membership]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Membership ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Fields to update on the membership
 *             properties:
 *               level:
 *                 type: string
 *                 example: Silver
 *               discountPercent:
 *                 type: integer
 *                 example: 15
 *     responses:
 *       200:
 *         description: Membership updated
 *       400:
 *         description: Validation error or missing/invalid fields
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can update memberships
 *       404:
 *         description: Membership not found
 */

// Update membership
router.put('/:id', isAdmin, async function (req, res, next) {
  try {
    const membership = await membershipService.update(req.params.id, req.body);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Membership updated",
        membership: membership,
      },
    });
  } catch (err) {
    next(err);
  }
});


module.exports = router;
