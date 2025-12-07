var express = require("express");
var router = express.Router();
const db = require("../models");
const isAdmin = require('../middleware/isAdmin');
const isAuth = require("../middleware/middleware");
const BrandService = require("../services/BrandService");

const brandService = new BrandService(db);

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

// Get brand with id
router.get("/:id", isAuth, async function (req, res, next) {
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
