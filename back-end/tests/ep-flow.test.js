const request = require("supertest");
const app = require("../app");
const db = require("../models");
const { sequelize } = db;

describe("CRUD flow for TEST_CATEGORY / TEST_BRAND / TEST_PRODUCT", () => {



    let adminToken;
    let testCategoryId;
    let testBrandId;
    let testProductId;

    it("Create a new category named TEST_CATEGORY.", async () => {
    const adminInfo = await request(app).post("/auth/login").send({
        username: "Admin",
        password: "P@ssword2023",
    });

    adminToken = adminInfo.body.data.token;

    const response = await request(app)
        .post("/category")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "TEST_CATEGORY", description: "A TEST CATEGORY" });

    expect(response.statusCode).toBe(201);
    expect(response.body.status).toBe("success");
    expect(response.body.statuscode).toBe(201);
    expect(response.body.data.result).toBe("Category created");
    expect(response.body.data.category.name).toBe("TEST_CATEGORY");

    testCategoryId = response.body.data.category.id;
    });

    it("Create a new brand named TEST_BRAND.", async () => {
    const adminInfo = await request(app).post("/auth/login").send({
        username: "Admin",
        password: "P@ssword2023",
    });

    adminToken = adminInfo.body.data.token;

    const response = await request(app)
        .post("/brands")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "TEST_BRAND", description: "A TEST BRAND" });

    expect(response.statusCode).toBe(201);
    expect(response.body.status).toBe("success");
    expect(response.body.statuscode).toBe(201);
    expect(response.body.data.result).toBe("Brand created");
    expect(response.body.data.brand.name).toBe("TEST_BRAND");

    testBrandId = response.body.data.brand.id;
    });

    it("Create a new product named TEST_PRODUCT.", async () => {
    const adminInfo = await request(app).post("/auth/login").send({
        username: "Admin",
        password: "P@ssword2023",
    });

    adminToken = adminInfo.body.data.token;

    const response = await request(app)
        .post("/products")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
        name: "TEST_PRODUCT",
        price: 99.99,
        description: "A TEST PRODUCT",
        imageUrl: "http://images.restapi.co.za/products/product-mxq-4k.png",
        brandId: testBrandId,
        categoryId: testCategoryId,
        quantity: 10,
        });

    expect(response.statusCode).toBe(201);
    expect(response.body.status).toBe("success");
    expect(response.body.statuscode).toBe(201);
    expect(response.body.data.result).toBe("Product created");
    expect(response.body.data.product.name).toBe("TEST_PRODUCT");

    testProductId = response.body.data.product.id;
    });

    it("Get the newly crated product by id with all info including category and brand name.", async () => {
    const response = await request(app).get(`/products/${testProductId}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.statuscode).toBe(200);
    expect(response.body.data.result).toBe("Product found");
    expect(response.body.data.product.name).toBe("TEST_PRODUCT");
    expect(response.body.data.product.price).toBe(99.99);
    expect(response.body.data.product.description).toBe("A TEST PRODUCT");
    expect(response.body.data.product.imageUrl).toBe(
        "http://images.restapi.co.za/products/product-mxq-4k.png"
    );
    expect(response.body.data.product.quantity).toBe(10);
    expect(response.body.data.product.isDeleted).toBe(false);
    expect(response.body.data.product).toHaveProperty("createdAt");
    expect(response.body.data.product).toHaveProperty("updatedAt");
    expect(typeof response.body.data.product.createdAt).toBe("string");
    expect(typeof response.body.data.product.updatedAt).toBe("string");
    expect(response.body.data.product.brand).toBe("TEST_BRAND");
    expect(response.body.data.product.category).toBe("TEST_CATEGORY");
    });

    it("Change the name of TEST_CATEGORY to TEST_CATEGORY2", async () => {
    const adminInfo = await request(app).post("/auth/login").send({
        username: "Admin",
        password: "P@ssword2023",
    });

    adminToken = adminInfo.body.data.token;

    const response = await request(app)
        .put(`/category/${testCategoryId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
        name: "TEST_CATEGORY2",
        description: "A UPDATED TEST CATEGORY",
        });

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.statuscode).toBe(200);
    expect(response.body.data.result).toBe("Category updated");
    expect(response.body.data.category.name).toBe("TEST_CATEGORY2");

    testCategoryId = response.body.data.category.id;
    });

    it("Change the name of TEST_BRAND to TEST_BRAND2", async () => {
    const adminInfo = await request(app).post("/auth/login").send({
        username: "Admin",
        password: "P@ssword2023",
    });

    adminToken = adminInfo.body.data.token;

    const response = await request(app)
        .put(`/brands/${testBrandId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
        name: "TEST_BRAND2",
        description: "A UPDATED TEST BRAND",
        });

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.statuscode).toBe(200);
    expect(response.body.data.result).toBe("Brand updated");
    expect(response.body.data.brand.name).toBe("TEST_BRAND2");

    testBrandId = response.body.data.brand.id;
    });

    it("Get TEST_PRODUCT by id with all info including the new category and brand name.", async () => {
    const response = await request(app).get(`/products/${testProductId}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.statuscode).toBe(200);
    expect(response.body.data.result).toBe("Product found");
    expect(response.body.data.product.name).toBe("TEST_PRODUCT");
    expect(response.body.data.product.price).toBe(99.99);
    expect(response.body.data.product.description).toBe("A TEST PRODUCT");
    expect(response.body.data.product.imageUrl).toBe(
        "http://images.restapi.co.za/products/product-mxq-4k.png"
    );
    expect(response.body.data.product.quantity).toBe(10);
    expect(response.body.data.product.isDeleted).toBe(false);
    expect(response.body.data.product).toHaveProperty("createdAt");
    expect(response.body.data.product).toHaveProperty("updatedAt");
    expect(typeof response.body.data.product.createdAt).toBe("string");
    expect(typeof response.body.data.product.updatedAt).toBe("string");
    expect(response.body.data.product.brand).toBe("TEST_BRAND2");
    expect(response.body.data.product.category).toBe("TEST_CATEGORY2");
    });

    it("Delete TEST_PRODUCT", async () => {
    const adminInfo = await request(app).post("/auth/login").send({
        username: "Admin",
        password: "P@ssword2023",
    });

    adminToken = adminInfo.body.data.token;

    const response = await request(app)
        .delete(`/products/${testProductId}`)
        .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.statuscode).toBe(200);
    expect(response.body.data.result).toBe("Product deleted");
    expect(response.body.data.product.deletedProduct).toBe(true);
    });

    afterAll(async () => {
        await sequelize.close();
    })
});