var express = require("express");
var router = express.Router();
var axios = require("axios");

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";

router.get("/", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  try {
    const apiResponse = await axios.get(`${API_BASE_URL}/products`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    const body = apiResponse.data;
    const data = body.data || {};
    const products = data.products || [];

    res.render("products", {
      products,
      search: "",
      searchType: "name",
    });
  } catch (err) {
    next(err);
  }
});

router.get("/new", function (req, res) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  res.render("products-new", {
    error: null,
  });
});

router.post("/search", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const search = (req.body.search || "").trim();
  const searchType = req.body.searchType || "name";

  if (!search) {
    return res.redirect("/products");
  }

  try {
    const requestBody = {};

    if (searchType === "name") {
      requestBody.name = search;
    } else if (searchType === "brand") {
      requestBody.brand = search;
    } else if (searchType === "category") {
      requestBody.category = search;
    }

    const apiResponse = await axios.post(
      `${API_BASE_URL}/search`,
      requestBody,
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

    const body = apiResponse.data;
    const data = body.data || {};
    const productsData = data.products || [];

    const products = Array.isArray(productsData)
      ? productsData
      : productsData.items || [];

    res.render("products", { products, search, searchType });
  } catch (err) {
    console.error("Admin search error", err.response?.data || err.message);

    res.render("products", {
      products: [],
      search,
      searchType,
      error: "Search failed",
    });
  }
});

router.post("/new", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const { name, price, description, imageUrl, quantity, brandId, categoryId } =
    req.body;

  try {
    await axios.post(
      `${API_BASE_URL}/products`,
      {
        name,
        price,
        description,
        imageUrl,
        quantity,
        brandId,
        categoryId,
      },
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

    return res.redirect("/products");
  } catch (err) {
    let errorMessage = "Failed to create product";

    if (err.response && err.response.data && err.response.data.data) {
      errorMessage = err.response.data.data.result || errorMessage;
    }

    return res.status(400).render("products-new", {
      error: errorMessage,
      name,
      price,
      description,
      imageUrl,
      quantity,
      brandId,
      categoryId,
    });
  }
});

router.get("/:id/edit", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const productId = req.params.id;

  try {
    const apiResponse = await axios.get(
      `${API_BASE_URL}/products/${productId}`,
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

    const body = apiResponse.data;
    const data = body.data || {};
    const product = data.product;

    if (!product) {
      return res.status(404).render("error", {
        message: "Product not found",
        error: {},
      });
    }

    res.render("products-edit", {
      error: null,
      product,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/:id/edit", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const productId = req.params.id;
  const { name, price, description, imageUrl, quantity, brandId, categoryId } =
    req.body;

  try {
    await axios.put(
      `${API_BASE_URL}/products/${productId}`,
      {
        name,
        price,
        description,
        imageUrl,
        quantity,
        brandId,
        categoryId,
      },
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

    return res.redirect("/products");
  } catch (err) {
    let errorMessage = "Failed to update product";

    if (err.response && err.response.data && err.response.data.data) {
      errorMessage = err.response.data.data.result || errorMessage;
    }

    return res.status(400).render("products-edit", {
      error: errorMessage,
      product: {
        id: productId,
        name,
        price,
        description,
        imageUrl,
        quantity,
        brandId,
        categoryId,
      },
    });
  }
});

router.post("/:id/delete", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const productId = req.params.id;

  try {
    await axios.delete(`${API_BASE_URL}/products/${productId}`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    return res.redirect("/products");
  } catch (err) {
    console.error("Admin delete error:", err.response?.data || err.message);

    return res.status(500).render("error", {
      message: "Failed to delete product",
      error: {},
    });
  }
});

module.exports = router;
