var express = require("express");
var router = express.Router();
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
 *       Uses a raw SQL query on the back-end.
 *     tags: [Search]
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
    const products = await productService.search(req.body);

    if (!products || products.total === 0) {
      return res.status(200).json({
        status: "success",
        statuscode: 200,
        data: {
          result: "No products matched your search",
          products: products
        }
      });
    }

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Products found",
        products: products,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;