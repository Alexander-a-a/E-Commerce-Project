var express = require("express");
var router = express.Router();
const isAuth = require("../middleware/middleware");
const isAdmin = require("../middleware/isAdmin");
const db = require("../models");
const ProductService = require("../services/ProductService");

const productService = new ProductService(db);

// Get all
router.get("/", isAuth, async function (req, res, next) {
  try {

    const isAdmin = req.user && req.user.roleName === "Admin";
    // if (!req.user.roleName === 'Admin') 
    const products = await productService.getAllProducts(isAdmin);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: isAdmin
        ? "All products (including deleted found)"
        : "Products found",
        products: products,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Get product with id
router.get("/:id", isAuth, async function (req, res, next) {
  try {
    const product = await productService.getProductById(req.params.id);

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

// Update product
router.put("/:id", isAuth, async function (req, res, next) {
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

// Soft delete product
router.delete("/:id", isAuth, async function (req, res, next) {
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



// // Get all deleted only
// router.get("/", isAuth, async)

module.exports = router;
