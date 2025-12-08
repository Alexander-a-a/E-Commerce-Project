const { Op } = require("sequelize");
class CategoryService {
  constructor(db) {
    this.Category = db.Category;
    this.Products = db.Products;
  }

  async create(payload) {
    if (!payload) {
      const err = new Error("Payload is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const { name, description } = payload;

    const nameNorm = (name || "").trim();
    const descriptionNorm = (description || "").trim();

    if (!nameNorm) {
      const err = new Error("Name is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!descriptionNorm) {
      const err = new Error("Description is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const existingCategory = await this.Category.findOne({
      where: { name: nameNorm },
    });

    if (existingCategory) {
      const err = new Error("Name already in use");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    try {
      const newCategory = await this.Category.create({
        name: nameNorm,
        description: descriptionNorm,
      });

      return newCategory;
    } catch (err) {
      err.httpStatus = err.httpStatus || 500;
      err.code = err.code || "APP_INTERNAL";
      throw err;
    }
  }

  async getAll() {
    const categories = await this.Category.findAll({});

    return categories;
  }

  async getCategoryById(categoryId) {
    if (!categoryId) {
      const err = new Error("CategoryId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const categoryIdNorm = Number(categoryId);

    if (!Number.isInteger(categoryIdNorm) || categoryIdNorm <= 0) {
      const err = new Error("CategoryId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const category = await this.Category.findOne({
      where: { id: categoryIdNorm },
    });

    if (!category) {
      const err = new Error("Category not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    return category;
  }

  async update(categoryId, payload) {
    if (!categoryId) {
      const err = new Error("CategoryId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }
    
    if (!payload) {
      const err = new Error("Payload is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const { name, description } = payload;

    const categoryIdNorm = Number(categoryId);
    const nameNorm = (name || "").trim();
    const descriptionNorm = (description || "").trim();

    if (!nameNorm) {
      const err = new Error("Name is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!descriptionNorm) {
      const err = new Error("Description is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!Number.isInteger(categoryIdNorm) || categoryIdNorm <= 0) {
      const err = new Error("CategoryId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const existingCategory = await this.Category.findOne({
      where: { id: categoryIdNorm },
    });

    if (!existingCategory) {
      const err = new Error("Category not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const duplicate = await this.Category.findOne({
      where: {
        name: nameNorm,
        id: { [Op.ne]: categoryIdNorm },
      },
    });

    if (duplicate) {
      const err = new Error("Name already in use");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    try {
      await existingCategory.update({
        name: nameNorm,
        description: descriptionNorm,
      });
    } catch (err) {
      err.httpStatus = err.httpStatus || 500;
      err.code = err.code || "APP_INTERNAL";
      throw err;
    }

    const updatedCategory = await this.Category.findOne({
      where: { id: categoryIdNorm },
    });

    return updatedCategory;
  }

  async delete(categoryId) {
    if (!categoryId) {
      const err = new Error("CategoryId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }
    const categoryIdNorm = Number(categoryId);

    if (!Number.isInteger(categoryIdNorm) || categoryIdNorm <= 0) {
      const err = new Error("CategoryId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const existingCategory = await this.Category.findOne({
      where: { id: categoryIdNorm },
    });

    if (!existingCategory) {
      const err = new Error("Category not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const existingProduct = await this.Products.findOne({
      where: { categoryId: categoryIdNorm },
    });

    if (existingProduct) {
      const err = new Error("Cannot delete category with products inside");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    await this.Category.destroy({
      where: { id: categoryIdNorm },
    });

    return { deleted: true };
  }
}

module.exports = CategoryService;
