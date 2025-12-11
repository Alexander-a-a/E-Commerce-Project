var express = require("express");
var router = express.Router();
const db = require("../models");
const isAdmin = require('../middleware/isAdmin');
const BrandService = require("../services/BrandService");

const brandService = new BrandService(db);


/**
 * @swagger
 * /brands:
 *   get:
 *     summary: Get all brands
 *     description: Returns all brands using the standard JSON response format.
 *     tags: [Brands]
 *     responses:
 *       200:
 *         description: Brands found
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
 *                       example: Brands found
 *                     brands:
 *                       type: array
 *                       items:
 *                         type: object
 *                         description: A brand object
 */


// Get all brands
router.get("/", async function (req, res, next) {
  try {
    const brands = await brandService.getAll();

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Brands found",
        brands: brands,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /brands/{id}:
 *   get:
 *     summary: Get a brand by ID
 *     description: Returns a single brand using the standard JSON response format.
 *     tags: [Brands]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Brand ID
 *     responses:
 *       200:
 *         description: Brand found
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
 *                       example: Brand found
 *                     brand:
 *                       type: object
 *                       description: The brand object with all its fields.
 *       404:
 *         description: Brand not found
 */


// Get brand with id
router.get("/:id", async function (req, res, next) {
  try {
    const brand = await brandService.getById(req.params.id);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Brand found",
        brand: brand,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /brands:
 *   post:
 *     summary: Create a new brand
 *     description: Create a new brand. Only Admin users can access this endpoint.
 *     tags: [Brands]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *                 example: Apple
 *               description:
 *                 type: string
 *                 example: Manufacturer of phones, tablets and computers
 *     responses:
 *       201:
 *         description: Brand created
 *       400:
 *         description: Validation error or missing fields
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can create brands
 */


// Add brand
router.post("/", isAdmin, async function (req, res, next) {
  try {
    const brand = await brandService.create(req.body);

    return res.status(201).json({
      status: "success",
      statuscode: 201,
      data: {
        result: "Brand created",
        brand: brand,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /brands/{id}:
 *   put:
 *     summary: Update a brand
 *     description: Update a brand by ID. Only Admin users can access this endpoint.
 *     tags: [Brands]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Brand ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Fields to update on the brand
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Brand updated
 *       400:
 *         description: Validation error or missing fields
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can update brands
 *       404:
 *         description: Brand not found
 */


// Update brand
router.put("/:id", isAdmin, async function (req, res, next) {
  try {
    const brand = await brandService.update(req.params.id, req.body);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Brand updated",
        brand: brand,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /brands/{id}:
 *   delete:
 *     summary: Delete a brand
 *     description: Delete a brand by ID. Only Admin users can access this endpoint.
 *     tags: [Brands]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Brand ID
 *     responses:
 *       200:
 *         description: Brand deleted
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can delete brands
 *       404:
 *         description: Brand not found
 */


// Delete brand
router.delete("/:id", isAdmin, async function (req, res, next) {
  try {
    const brand = await brandService.delete(req.params.id);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Brand deleted",
        brand: brand,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
