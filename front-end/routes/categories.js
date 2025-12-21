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
      minute: "2-digit",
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

// Get all categories
router.get("/", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  try {
    const apiResponse = await axios.get(`${API_BASE_URL}/category`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    const body = apiResponse.data;
    const data = body.data || {};
    const categories = (data.categories || []).map((c) => ({
      ...c,
      createdAtFormatted: formatDate(c.createdAt),
      updatedAtFormatted: formatDate(c.updatedAt),
    }));

    res.render("categories", {
      categories,
      error: null,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    console.error(
      "Admin categories list error",
      err.response?.data || err.message
    );
    next(err);
  }
});

// Get new category - show create form
router.get("/new", function (req, res) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  res.render("categories-new", {
    error: null,
    name: "",
    description: "",
    nameError: null,
  });
});

// Post create new category
router.post("/new", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const { name, description } = req.body;

  try {
    await axios.post(
      `${API_BASE_URL}/category`,
      {
        name,
        description,
      },
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

    return res.redirect("/categories");
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    let errorMessage = "Failed to create category";

    if (err.response && err.response.data && err.response.data.data) {
      errorMessage = err.response.data.data.result || errorMessage;
    }

    return res.status(400).render("categories-new", {
      error: errorMessage,
      name,
      description,
      nameError: null,
    });
  }
});

// Get category edit
router.get("/:id/edit", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const categoryId = req.params.id;

  try {
    const apiResponse = await axios.get(
      `${API_BASE_URL}/category/${categoryId}`,
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

    const body = apiResponse.data;
    const data = body.data || {};
    const category = data.category;

    if (!category) {
      return res.status(404).render("error", {
        message: "Category not found",
        error: {},
      });
    }

    res.render("categories-edit", {
      error: null,
      category,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    if (err.response?.status === 404) {
      return res.status(404).render("error", {
        message: "Category not found",
        error: {},
      });
    }
    next(err);
  }
});

// Post update the category
router.post("/:id/edit", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const categoryId = req.params.id;
  const { name, description } = req.body;

  try {
    await axios.put(
      `${API_BASE_URL}/category/${categoryId}`,
      {
        name,
        description,
      },
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

    return res.redirect("/categories");
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    let errorMessage = "Failed to update category";

    if (err.response && err.response.data && err.response.data.data) {
      errorMessage = err.response.data.data.result || errorMessage;
    }

    return res.status(400).render("categories-edit", {
      error: errorMessage,
      category: {
        id: categoryId,
        name,
        description,
      },
    });
  }
});

// Post delete category
router.post("/:id/delete", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const categoryId = req.params.id;

  try {
    await axios.delete(`${API_BASE_URL}/category/${categoryId}`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    return res.redirect("/categories");
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    console.error("Admin delete error:", err.response?.data || err.message);

    let details = "";

    if (err.response && err.response.data && err.response.data.data) {
      details = err.response.data.data.result || "";
    }

    return res.status(400).render("error", {
      message: "Failed to delete category",
      details,
      error: {},
    });
  }
});

module.exports = router;
