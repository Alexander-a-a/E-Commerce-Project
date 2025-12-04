class InitService {
  constructor(db, membershipService, roleService, userService) {
    this.Users = db.Users;
    this.Roles = db.Roles;
    this.Membership = db.Membership;
    this.Products = db.Products;
    this.Brand = db.Brand;
    this.Category = db.Category;
    this.membershipService = membershipService;
    this.roleService = roleService;
    this.userService = userService;
    this.bcrypt = require("bcrypt");
    this.axios = require("axios");
  }

  async init() {
    const userCount = await this.Users.count();
    const productCount = await this.Products.count();

    if (userCount === 0 && productCount === 0) {
        // Fresh database: continue with seeding
    } else if (userCount > 0 && productCount > 0) {
      return { result: "Database already initialized" };
    } else {
      const err = new Error("Database in inconsistent state");
      err.httpStatus = 500;
      err.code = "APP_INTERNAL";
      throw err;
    }

    await this.membershipService.ensureDefaultMemberships();

    const bronzeMembership = await this.Membership.findOne({
      where: { level: "Bronze" },
    });

    if (!bronzeMembership) {
      const err = new Error("No membership found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    await this.roleService.ensureDefaultRoles();

    const adminRole = await this.Roles.findOne({
      where: { name: "Admin" },
    });

    if (!adminRole) {
      const err = new Error("No role found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const hashedPassword = await this.bcrypt.hash("P@ssword2023", 10);

    const adminPayload = {
      firstname: "Admin",
      lastname: "Support",
      username: "Admin",
      email: "admin@noroff.no",
      password: hashedPassword,
      address: "Online",
      telephone: "911",
      roleId: adminRole.id,
      membershipId: bronzeMembership.id,
      totalItemsPurchased: 0,
    };

    const newAdmin = await this.Users.create(adminPayload);

    try {
      const response = await this.axios.get(
        "http://backend.restapi.co.za/items/products"
      );

      const data = response.data;

      if (!data) {
        const err = new Error("No data found");
        err.httpStatus = 404;
        err.code = "APP_NOT_FOUND";
        throw err;
      }

      const apiProducts = data.data;

      if (!Array.isArray(apiProducts) || apiProducts.length === 0) {
        const err = new Error("No data found");
        err.httpStatus = 404;
        err.code = "APP_NOT_FOUND";
        throw err;
      }

      for (const apiProduct of apiProducts) {
        const brandName = apiProduct.brand;

        let brand = await this.Brand.findOne({
          where: { name: brandName },
        });

        if (!brand) {
          brand = await this.Brand.create({
            name: brandName,
            description: "Imported from Noroff API",
          });
        }

        const categoryName = apiProduct.category;

        let category = await this.Category.findOne({
          where: { name: categoryName },
        });

        if (!category) {
          category = await this.Category.create({
            name: categoryName,
            description: "Imported from Noroff API",
          });
        }

        const productName = apiProduct.name;
        const productDescription = apiProduct.description;
        const productPrice = apiProduct.price;
        const productQuantity = apiProduct.quantity;
        const productImg = apiProduct.imgurl;

        await this.Products.create({
          name: productName,
          description: productDescription,
          price: Number(productPrice),
          quantity: productQuantity,
          imageUrl: productImg,
          brandId: brand.id,
          categoryId: category.id,
          isDeleted: false,
        });
      }
    } catch (err) {
      err.httpStatus = err.httpStatus || 500;
      err.code = err.code || "APP_INTERNAL";
      throw err;
    }

    return {
      result: "Database seeded",
      adminId: newAdmin.id,
    };
  }
}

module.exports = InitService;
