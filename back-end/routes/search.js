var express = require("express");
var router = express.Router();
const jwt = require("jsonwebtoken");
const db = require("../models");
const ProductService = require("../services/ProductService");
const productService = new ProductService(db);


/**
 * @swagger
 * /search:
 *   post:
 *     summary: Search for products
 *     description: |
 *       Search for products by partial name, exact category name, or exact brand name.
 *       If an Authorization header with an Admin JWT is provided, the search will also include soft-deleted products.
 *     tags: [Search]
 *     parameters:
 *       - in: header
 *         name: Authorization
 *         required: false
 *         description: >
 *           Optional Bearer token. If a valid Admin token is provided, the search will also include deleted products.
 *         schema:
 *           type: string
 *           example: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Partial product name to search for
 *                 example: iPhone
 *               category:
 *                 type: string
 *                 description: Exact category name
 *                 example: Phones
 *               brand:
 *                 type: string
 *                 description: Exact brand name
 *                 example: Apple
 *     responses:
 *       200:
 *         description: Products found or no matches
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
 *                       description: Result message like "Products found", "Products found (including deleted)" or "No products matched your search"
 *                       example: Products found
 *                     products:
 *                       type: object
 *                       description: Search result object
 *                       properties:
 *                         items:
 *                           type: array
 *                           description: Array of matching products
 *                           items:
 *                             type: object
 *                             description: A product object
 *                         total:
 *                           type: integer
 *                           description: Number of records found
 *                           example: 3
 *       400:
 *         description: Validation error or missing all fields
 */


router.post("/", async function(req, res, next) {
  try {
    let includeDeleted = false;
    let payload = null;
    

    const authHeader = req.headers.authorization || "";


    let token = null;
    if (authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7);
    }

    if (token) {
      try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
        console.log("SEARCH token payload:", payload);

        if (payload && payload.roleName === "Admin") {
          includeDeleted = true;
        }

        } catch (e) {

        }
      }
    const searchPayload = { ...req.body, includeDeleted}

    const products = await productService.search(searchPayload);

    if (!products || products.total === 0) {
      return res.status(200).json({
        status: "success",
        statuscode: 200,
        data: {
          result: includeDeleted
            ? "No products (including deleted) matched your search"
            : "No products matched your search",
          products: products
        }
      });
    }

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: includeDeleted
          ? "Products found (including deleted)"
          : "Products found",
        products: products,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;