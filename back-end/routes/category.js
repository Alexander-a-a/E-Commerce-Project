var express = require("express");
var router = express.Router();
const isAdmin = require("../middleware/isAdmin");
const db = require("../models");
const CategoryService = require("../services/CategoryService");
const categoryService = new CategoryService(db);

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
