const { Op } = require("sequelize");
class ProductService {
  constructor(db) {
    this.Products = db.Products;
    this.Brand = db.Brand;
    this.Category = db.Category;
  }

  async create(payload) {
    if (!payload) {
      const err = new Error("Payload is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const {
      name,
      price,
      description,
      imageUrl,
      brandId,
      categoryId,
      quantity,
    } = payload;

    const nameNorm = (name || "").trim();
    const priceNorm = String(price ?? "").trim();
    const descriptionNorm = (description || "").trim();

    if (imageUrl === undefined || imageUrl === null) {
      const err = new Error("Image is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (typeof imageUrl !== "string") {
      const err = new Error("Image must be a string");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const imageNorm = (imageUrl || "").trim();
    const brandIdNorm = Number(brandId);
    const categoryIdNorm = Number(categoryId);

    if (!nameNorm) {
      const err = new Error("Name is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const existingProduct = await this.Products.findOne({
      where: { name: nameNorm, isDeleted: false },
    });

    if (existingProduct) {
      const err = new Error("Name already in use");
      err.httpStatus = 409;
      err.code = "APP_CONFLICT";
      throw err;
    }

    if (!descriptionNorm) {
      const err = new Error("Description is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!priceNorm) {
      const err = new Error("Price is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!imageNorm) {
      const err = new Error("Image is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!/^https?:\/\/\S+/i.test(imageNorm)) {
      const err = new Error("Image must be a valid URL (http/https)");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const priceNumber = parseFloat(priceNorm);

    if (Number.isNaN(priceNumber)) {
      const err = new Error("Price must be a number");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (priceNumber <= 0) {
      const err = new Error("Price must be more than 0");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (brandId === undefined || brandId === null) {
      const err = new Error("BrandId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (categoryId === undefined || categoryId === null) {
      const err = new Error("CategoryId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!Number.isInteger(brandIdNorm) || brandIdNorm <= 0) {
      const err = new Error("BrandId must be a positive integer");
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

    const quantityRaw = quantity ?? "";

    const quantityTrimmed = String(quantityRaw).trim();

    if (quantityTrimmed === "") {
      const err = new Error("Quantity is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const quantityNumber = Number(quantityTrimmed);

    if (!Number.isInteger(quantityNumber) || quantityNumber < 0) {
      const err = new Error("Quantity must be a non-negative integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const existingBrand = await this.Brand.findOne({
      where: { id: brandIdNorm },
    });

    if (!existingBrand) {
      const err = new Error("Brand not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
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

    try {
      const newProduct = await this.Products.create({
        name: nameNorm,
        price: priceNumber,
        description: descriptionNorm,
        imageUrl: imageNorm,
        brandId: brandIdNorm,
        categoryId: categoryIdNorm,
        quantity: quantityNumber,
      });

      return newProduct;
    } catch (err) {
      err.httpStatus = err.httpStatus || 500;
      err.code = err.code || "APP_INTERNAL";
      throw err;
    }
  }

  async getAllProducts(includeDeleted = false) {
    try {
      const sequelize = this.Products.sequelize;

      let whereClause = "";
      const replacements = {};

      if (!includeDeleted) {
        whereClause = "WHERE p.isDeleted = :isDeleted";
        replacements.isDeleted = false;
      }

      const [rows] = await sequelize.query(
        `
            SELECT
                p.id,
                p.name,
                p.price,
                p.description,
                p.imageUrl,
                p.quantity,
                p.isDeleted,
                p.createdAt,
                p.updatedAt,
                p.brandId,
                p.categoryId,
                b.name AS brand,
                c.name AS category
            FROM PRODUCTS AS p
            LEFT JOIN Brands AS b
                ON p.brandId = b.id
            LEFT JOIN Categories AS c
                ON p.categoryId = c.id
            ${whereClause}
            ORDER BY p.id ASC
            `,
        { replacements }
      );

      const normalizeRows = rows.map((row) => ({
        ...row,
        isDeleted: !!row.isDeleted,
      }));

      return normalizeRows;
    } catch (err) {
      err.httpStatus = err.httpStatus || 500;
      err.code = err.code || "APP_INTERNAL";
      throw err;
    }
  }

  async getProductById(productId, includeDeleted = false) {
    if (!productId) {
      const err = new Error("ProductId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const productIdNorm = Number(productId);

    if (!Number.isInteger(productIdNorm) || productIdNorm <= 0) {
      const err = new Error("ProductId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const where = { id: productIdNorm };

    if (!includeDeleted) {
      where.isDeleted = false;
    }

    const product = await this.Products.findOne({
      where,
      include: [{ model: this.Brand }, { model: this.Category }],
    });

    if (!product) {
      const err = new Error("Product not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const plain = product.get({ plain: true });

    const { Brand, Category, ...rest } = plain;

    return {
      ...rest,
      brand: Brand ? Brand.name : null,
      category: Category ? Category.name : null,
    };
  }

  async updateProduct(productId, payload) {
    if (!productId) {
      const err = new Error("ProductId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const productIdNorm = Number(productId);

    if (!Number.isInteger(productIdNorm) || productIdNorm <= 0) {
      const err = new Error("ProductId must be a positive integer");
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

    const existingProduct = await this.Products.findOne({
      where: { id: productIdNorm },
    });

    if (!existingProduct) {
      const err = new Error("Product not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const {
      name,
      price,
      description,
      imageUrl,
      image,
      brandId,
      categoryId,
      quantity,
    } = payload;

    const nameNorm = (name || "").trim();
    const priceNorm = String(price ?? "").trim();
    const descriptionNorm = (description || "").trim();

    const imageValue = imageUrl ?? image;

    if (imageValue === undefined || imageValue === null) {
      const err = new Error("Image is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (typeof imageValue !== "string") {
      const err = new Error("Image must be a string");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const imageNorm = imageValue.trim();
    const brandIdNorm = Number(brandId);
    const categoryIdNorm = Number(categoryId);

    if (!nameNorm) {
      const err = new Error("Name is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const existingNameProduct = await this.Products.findOne({
      where: {
        name: nameNorm,
        isDeleted: false,
        id: { [Op.ne]: productIdNorm },
      },
    });

    if (existingNameProduct) {
      const err = new Error("Name already in use");
      err.httpStatus = 409;
      err.code = "APP_CONFLICT";
      throw err;
    }

    if (!descriptionNorm) {
      const err = new Error("Description is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!priceNorm) {
      const err = new Error("Price is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!imageNorm) {
      const err = new Error("Image is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!/^https?:\/\/\S+/i.test(imageNorm)) {
      const err = new Error("Image must be a valid URL (http/https)");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const priceNumber = parseFloat(priceNorm);

    if (Number.isNaN(priceNumber)) {
      const err = new Error("Price must be a number");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (priceNumber <= 0) {
      const err = new Error("Price must be more than 0");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (brandId === undefined || brandId === null) {
      const err = new Error("BrandId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (categoryId === undefined || categoryId === null) {
      const err = new Error("CategoryId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!Number.isInteger(brandIdNorm) || brandIdNorm <= 0) {
      const err = new Error("BrandId must be a positive integer");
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

    const quantityRaw = quantity ?? "";

    const quantityTrimmed = String(quantityRaw).trim();

    if (quantityTrimmed === "") {
      const err = new Error("Quantity is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const quantityNumber = Number(quantityTrimmed);

    if (!Number.isInteger(quantityNumber) || quantityNumber < 0) {
      const err = new Error("Quantity must be a non-negative integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const existingBrand = await this.Brand.findOne({
      where: { id: brandIdNorm },
    });

    if (!existingBrand) {
      const err = new Error("Brand not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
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

    await existingProduct.update({
      name: nameNorm,
      price: priceNumber,
      description: descriptionNorm,
      imageUrl: imageNorm,
      brandId: brandIdNorm,
      categoryId: categoryIdNorm,
      quantity: quantityNumber,
    });

    const updatedProduct = await this.Products.findOne({
      where: { id: productIdNorm },
    });

    return updatedProduct;
  }

  async deleteProduct(productId) {
    if (!productId) {
      const err = new Error("ProductId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const productIdNorm = Number(productId);

    if (!Number.isInteger(productIdNorm) || productIdNorm <= 0) {
      const err = new Error("ProductId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const product = await this.Products.findOne({
      where: { id: productIdNorm },
    });

    if (!product) {
      const err = new Error("Product not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    if (product.isDeleted) {
      return { deletedProduct: true };
    }

    await product.update({
      isDeleted: true,
    });

    return { deletedProduct: true };
  }

  async search(payload) {
    if (!payload) {
      const err = new Error("Payload is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const { name, category, brand, includeDeleted } = payload;

    const nameNorm = (name || "").trim();
    const categoryNorm = (category || "").trim();
    const brandNorm = (brand || "").trim();

    if (!nameNorm && !categoryNorm && !brandNorm) {
      const err = new Error("At least one field is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const sequelize = this.Products.sequelize;

    const whereClause = [];
    const replacements = {};

    if (!includeDeleted) {
      whereClause.push("p.isDeleted = 0");
    }

    if (nameNorm) {
      whereClause.push("p.name LIKE :name");
      replacements.name = `%${nameNorm}%`;
    }

    if (categoryNorm) {
      whereClause.push("c.name = :category");
      replacements.category = categoryNorm;
    }

    if (brandNorm) {
      whereClause.push("b.name = :brand");
      replacements.brand = brandNorm;
    }

    const whereSql = "WHERE " + whereClause.join(" AND ");

    try {
      const [rows] = await sequelize.query(
        `
            SELECT
                p.id,
                p.name,
                p.price,
                p.description,
                p.imageUrl,
                p.quantity,
                p.isDeleted,
                p.createdAt,
                p.updatedAt,
                p.brandId,
                p.categoryId,
                b.name AS brand,
                c.name AS category
            FROM Products AS p
            LEFT JOIN Brands AS b
                ON p.brandId = b.id
            LEFT JOIN Categories AS c
                ON p.categoryId = c.id
            ${whereSql}
            ORDER BY p.id ASC
            `,
        { replacements }
      );

      const normalizeRows = rows.map((row) => ({
        ...row,
        isDeleted: !!row.isDeleted,
      }));

      return {
        items: normalizeRows,
        total: normalizeRows.length,
      };
    } catch (err) {
      err.httpStatus = err.httpStatus || 500;
      err.code = err.code || "APP_INTERNAL";
      throw err;
    }
  }

  async getDeleted() {
    const deletedProducts = await this.Products.findAll({
      where: { isDeleted: true },
    });

    return deletedProducts;
  }
}

module.exports = ProductService;
