var express = require("express");
var router = express.Router();
var axios = require("axios");

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d
    .toLocaleString("en-GB", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    })
    .replace(",", "");
}

function handleAuthFail(res, err) {
  const status = err.response?.status;
  if (status === 401 || status === 403) {
    res.clearCookie("token");
    res.clearCookie("username");
    res.redirect("/auth/login");
    return true;
  }
  return false;
}

// Get all products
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
    const products = (data.products || []).map((p) => ({
      ...p,
      createdAtFormatted: formatDate(p.createdAt),
      updatedAtFormatted: formatDate(p.updatedAt)
    }))

    res.render("products", {
      products,
      search: "",
      searchType: "name",
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;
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
    nameError: null,
    name: "",
    price: "",
    description: "",
    imageUrl: "",
    quantity: "",
    brandId: "",
    categoryId: "",
  });
});

// Search product, category or brand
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
    if (handleAuthFail(res, err)) return;
    console.error("Admin search error", err.response?.data || err.message);

    res.render("products", {
      products: [],
      search,
      searchType,
      error: "Search failed",
    });
  }
});

// Post create new product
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
    if (handleAuthFail(res, err)) return;

    const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to create product";

    const status = err.response?.status;

    const isDuplicate =
      status === 409 ||
      /already exists|exists|duplicate|in use|already in use/i.test(apiMsg);

    return res.status(400).render("products-new", {
      error: apiMsg,
      name,
      price,
      description,
      imageUrl,
      quantity,
      brandId,
      categoryId,
      nameError: isDuplicate ? apiMsg : null,
    });
  }
});

// Get product edit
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
    if (handleAuthFail(res, err)) return;

    if (err.response?.status === 404) {
      return res.status(404).render("error", {
        message: "Product not found",
        error: {},
      });
    }
    next(err);
  }
});

// Post update the product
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
    if (handleAuthFail(res, err)) return;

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

// Post delete product (soft delete)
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
    if (handleAuthFail(res, err)) return;

    console.error("Admin delete error:", err.response?.data || err.message);

    let details = "";

    if (err.response && err.response.data && err.response.data.data) {
      details = err.response.data.data.result || "";
    }

    return res.status(400).render("error", {
      message: "Failed to delete product",
      details,
      error: {},
    });
  }
});

module.exports = router;
