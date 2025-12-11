var express = require("express");
var router = express.Router();
const isAdmin = require("../middleware/isAdmin");
const db = require("../models");
const ProductService = require("../services/ProductService");
const productService = new ProductService(db);

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Product management
 */

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Get all products
 *     description: |
 *       Returns all products.
 *       - Guests and normal users only see products that are not deleted.
 *       - Admin users see all products including soft-deleted ones.
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: List of products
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
 *                       example: Products found
 *                     products:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                             example: 1
 *                           name:
 *                             type: string
 *                             example: iPhone 6s Plus 16Gb
 *                           price:
 *                             type: number
 *                             format: float
 *                             example: 649
 *                           description:
 *                             type: string
 *                             example: 3D Touch. 12MP photos. 4K video.
 *                           imageUrl:
 *                             type: string
 *                             example: http://images.restapi.co.za/products/product-iphone.png
 *                           quantity:
 *                             type: integer
 *                             example: 2
 *                           isDeleted:
 *                             type: boolean
 *                             example: false
 *                           brandId:
 *                             type: integer
 *                             example: 1
 *                           categoryId:
 *                             type: integer
 *                             example: 1
 *                           brand:
 *                             type: string
 *                             example: Apple
 *                           category:
 *                             type: string
 *                             example: Phones
 */

// Get all
router.get("/", async function (req, res, next) {
  try {
    const includeDeleted = req.user && req.user.name === "Admin";
    const products = await productService.getAllProducts(includeDeleted);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: includeDeleted
          ? "All products (including deleted) found"
          : "Products found",
        products: products,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /products/deleted:
 *   get:
 *     summary: Get all soft-deleted products
 *     description: Returns all products that have been soft-deleted. Only Admin users can access this endpoint.
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Deleted products found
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
 *                       example: Deleted products found
 *                     products:
 *                       type: array
 *                       items:
 *                         type: object
 *                         description: A soft-deleted product object
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can access deleted products
 */


// Get deleted only
router.get("/deleted", isAdmin, async function (req, res, next) {
  try {
    const deletedProducts = await productService.getDeleted();

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Deleted products found",
        products: deletedProducts,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /products/{id}:
 *   get:
 *     summary: Get specific product by ID
 *     description: |
 *       Returns a single product using the standard JSON response format.
 *       - Guests and normal users only see products that are not deleted.
 *       - Admin users see all products including soft-deleted ones.
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Product found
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
 *                       example: Product found
 *                     product:
 *                       type: object
 *                       description: The product object with all its fields.
 *       404:
 *         description: Product not found
 */


// Get product with id
router.get("/:id", async function (req, res, next) {
  try {
    const includeDeleted = req.user && req.user.name === "Admin";
    const product = await productService.getProductById(
      req.params.id,
      includeDeleted
    );

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Product found",
        product: product,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /products:
 *   post:
 *     summary: Create a new product
 *     description: Create a new product. Only Admin users are allowed to access this endpoint.
 *     tags: [Products]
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
 *               - price
 *               - description
 *               - imageUrl
 *               - quantity
 *               - brandId
 *               - categoryId
 *             properties:
 *               name:
 *                 type: string
 *                 example: iPhone 6s Plus 16Gb
 *               price:
 *                 type: number
 *                 format: float
 *                 example: 649
 *               description:
 *                 type: string
 *                 example: 3D Touch. 12MP photos. 4K video.
 *               imageUrl:
 *                 type: string
 *                 example: http://images.restapi.co.za/products/product-iphone.png
 *               quantity:
 *                 type: integer
 *                 example: 10
 *               brandId:
 *                 type: integer
 *                 example: 1
 *               categoryId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Product created successfully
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
 *                       example: Product created
 *                     product:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           example: 1
 *                         name:
 *                           type: string
 *                           example: iPhone 6s Plus 16Gb
 *                         price:
 *                           type: number
 *                           format: float
 *                           example: 649
 *                         description:
 *                           type: string
 *                           example: 3D Touch. 12MP photos. 4K video.
 *                         imageUrl:
 *                           type: string
 *                           example: http://images.restapi.co.za/products/product-iphone.png
 *                         quantity:
 *                           type: integer
 *                           example: 10
 *                         isDeleted:
 *                           type: boolean
 *                           example: false
 *                         brandId:
 *                           type: integer
 *                           example: 1
 *                         categoryId:
 *                           type: integer
 *                           example: 1
 *       400:
 *         description: Validation error or missing fields
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can create products
 */


// Add product
router.post("/", isAdmin, async function (req, res, next) {
  try {
    const product = await productService.create(req.body);

    return res.status(201).json({
      status: "success",
      statuscode: 201,
      data: {
        result: "Product created",
        product: product,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /products/{id}:
 *   put:
 *     summary: Update an existing product
 *     description: Update a product by ID. Only Admin users can access this endpoint.
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Product ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Fields to update on the product
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *                 format: float
 *               description:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *               quantity:
 *                 type: integer
 *               brandId:
 *                 type: integer
 *               categoryId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Product updated
 *       400:
 *         description: Validation error or missing fields
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can update products
 *       404:
 *         description: Product not found
 */


// Update product
router.put("/:id", isAdmin, async function (req, res, next) {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Product updated",
        product: product,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /products/{id}:
 *   delete:
 *     summary: Delete (soft delete) a product
 *     description: Soft delete a product by ID. Only Admin users can access this endpoint.
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Product deleted (soft delete)
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can delete products
 *       404:
 *         description: Product not found
 */


// Soft delete product
router.delete("/:id", isAdmin, async function (req, res, next) {
  try {
    const product = await productService.deleteProduct(req.params.id);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Product deleted",
        product: product,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
