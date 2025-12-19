var express = require("express");
var router = express.Router();
const isAdmin = require("../middleware/isAdmin");
const db = require("../models");
const CategoryService = require("../services/CategoryService");
const categoryService = new CategoryService(db);

/**
 * @swagger
 * tags:
 *   name: Categories
 *   description: Category management
 */

/**
 * @swagger
 * /category:
 *   get:
 *     summary: Get all categories
 *     description: Returns all categories using the standard JSON response format.
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Categories found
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
 *                       example: Categories found
 *                     categories:
 *                       type: array
 *                       description: List of category records
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                             example: 2
 *                           name:
 *                             type: string
 *                             example: TVs
 *                           description:
 *                             type: string
 *                             example: Imported from Noroff API
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                             example: 2025-12-07T22:58:36.000Z
 *                           updatedAt:
 *                             type: string
 *                             format: date-time
 *                             example: 2025-12-07T22:58:36.000Z
 */


// Get all categories
router.get("/", async function (req, res, next) {
  try {
    const categories = await categoryService.getAll();

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Categories found",
        categories: categories,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /category/{id}:
 *   get:
 *     summary: Get a category by ID
 *     description: Returns a single category using the standard JSON response format.
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Category ID
 *     responses:
 *       200:
 *         description: Category found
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
 *                       example: Category found
 *                     category:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           example: 2
 *                         name:
 *                           type: string
 *                           example: TVs
 *                         description:
 *                           type: string
 *                           example: Imported from Noroff API
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                           example: 2025-12-07T22:58:36.000Z
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *                           example: 2025-12-07T22:58:36.000Z
 *       404:
 *         description: Category not found
 */


// Get by category by id
router.get("/:id", async function (req, res, next) {
  try {
    const category = await categoryService.getCategoryById(req.params.id);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Category found",
        category: category,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /category:
 *   post:
 *     summary: Create a new category
 *     description: Create a new category. Only Admin users can access this endpoint.
 *     tags: [Categories]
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
 *                 example: Phones
 *               description:
 *                 type: string
 *                 example: All phone-related products
 *     responses:
 *       201:
 *         description: Category created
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
 *                       example: Category created
 *                     category:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           example: 11
 *                         name:
 *                           type: string
 *                           example: TEST_CATEGORY
 *                         description:
 *                           type: string
 *                           example: A TEST CATEGORY
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *       400:
 *         description: Validation error or missing fields
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can create categories
 */


// Create new category
router.post("/", isAdmin, async function (req, res, next) {
  try {
    const category = await categoryService.create(req.body);

    return res.status(201).json({
      status: "success",
      statuscode: 201,
      data: {
        result: "Category created",
        category: category,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /category/{id}:
 *   put:
 *     summary: Update a category
 *     description: Update a category by ID. Only Admin users can access this endpoint.
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Category ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Fields to update on the category
 *             properties:
 *               name:
 *                 type: string
 *                 example: TEST_CATEGORY2
 *               description:
 *                 type: string
 *                 example: A UPDATED TEST CATEGORY
 *     responses:
 *       200:
 *         description: Category updated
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
 *                       example: Category updated
 *                     category:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           example: 11
 *                         name:
 *                           type: string
 *                           example: TEST_CATEGORY2
 *                         description:
 *                           type: string
 *                           example: A UPDATED TEST CATEGORY
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *       400:
 *         description: Validation error or missing fields
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can update categories
 *       404:
 *         description: Category not found
 */



// Update category
router.put("/:id", isAdmin, async function (req, res, next) {
  try {
    const category = await categoryService.update(req.params.id, req.body);
    
    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Category updated",
        category: category,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /category/{id}:
 *   delete:
 *     summary: Delete a category
 *     description: Delete a category by ID. Only Admin users can access this endpoint.
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Category ID
 *     responses:
 *       200:
 *         description: Category deleted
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
 *                       example: Category deleted
 *                     category:
 *                       type: object
 *                       description: Information about the deleted category (implementation specific)
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can delete categories
 *       404:
 *         description: Category not found
 */


// Delete category
router.delete("/:id", isAdmin, async function (req, res, next) {
  try {
    const category = await categoryService.delete(req.params.id);
    
    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Category deleted",
        category: category,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
