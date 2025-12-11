const { Op } = require("sequelize");
class BrandService {
  constructor(db) {
    this.Brand = db.Brand;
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

    const existingBrand = await this.Brand.findOne({
        where: { name: nameNorm }
    });

    if (existingBrand) {
      const err = new Error("Name already in use");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    try {
      const newBrand = await this.Brand.create({
        name: nameNorm,
        description: descriptionNorm,
      });

      return newBrand;

    } catch (err) {
      err.httpStatus = err.httpStatus || 500;
      err.code = err.code || "APP_INTERNAL";
      throw err;
    }
  }

  async getAll() {
    const brands = await this.Brand.findAll({});

    return brands;
  }

  async getById(brandId) {
    if (!brandId) {
      const err = new Error("BrandId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const brandIdNorm = Number(brandId);

    if (!Number.isInteger(brandIdNorm) || brandIdNorm <= 0) {
      const err = new Error("BrandId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const brand = await this.Brand.findOne({
        where: { id: brandIdNorm }
    });

    if (!brand) {
      const err = new Error("Brand not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }
    
    return brand;
  }

  async update(brandId, payload) {

    if (!brandId) {
      const err = new Error("BrandId is required");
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


    const brandIdNorm = Number(brandId);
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

    if (!Number.isInteger(brandIdNorm) || brandIdNorm <= 0) {
      const err = new Error("BrandId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const existingBrand = await this.Brand.findOne({
        where: { id: brandIdNorm }
    });

    if (!existingBrand) {
      const err = new Error("Brand not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const duplicate = await this.Brand.findOne({
        where: {
            name: nameNorm,
            id: {[Op.ne]: brandIdNorm }
        }
    });

    if (duplicate) {
      const err = new Error("Name already in use");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    try {
      await existingBrand.update({
        name: nameNorm,
        description: descriptionNorm,
      });

    } catch (err) {
      err.httpStatus = err.httpStatus || 500;
      err.code = err.code || "APP_INTERNAL";
      throw err;
    }

    const updatedBrand = await this.Brand.findOne({
        where: { id: brandIdNorm }
    });
    
    return updatedBrand;
  }

  async delete(brandId) {
    if (!brandId) {
      const err = new Error("BrandId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const brandIdNorm = Number(brandId);

    if (!Number.isInteger(brandIdNorm) || brandIdNorm <= 0) {
      const err = new Error("BrandId must be a positive integer");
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

    const existingProduct = await this.Products.findOne({
        where: { brandId: brandIdNorm }
    });

    if (existingProduct) {
      const err = new Error("Cannot delete brand with products inside");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    await this.Brand.destroy({
      where: { id: brandIdNorm },
    });

    return { deleted: true };
  }
}

module.exports = BrandService;
