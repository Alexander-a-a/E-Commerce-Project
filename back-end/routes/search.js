var express = require("express");
var router = express.Router();
const db = require("../models");
const ProductService = require("../services/ProductService");
const productService = new ProductService(db);

router.post("/", async function(req, res, next) {
  try {
    const products = await productService.search(req.body);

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