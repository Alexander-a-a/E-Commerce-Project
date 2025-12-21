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

// Get all brands
router.get("/", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  try {
    const apiResponse = await axios.get(`${API_BASE_URL}/brands`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    const body = apiResponse.data;
    const data = body.data || {};
    const brands = (data.brands || []).map((b) => ({
      ...b,
      createdAtFormatted: formatDate(b.createdAt),
      updatedAtFormatted: formatDate(b.updatedAt),
    }));

    res.render("brands", {
      brands,
      error: null,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    console.error("Admin brands list error", err.response?.data || err.message);
    next(err);
  }
});

// Get new brands - show create form
router.get("/new", function (req, res) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  res.render("brands-new", {
    error: null,
    name: "",
    description: "",
    nameError: null,
  });
});

// Post create new brand
router.post("/new", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const { name, description } = req.body;

  try {
    await axios.post(
      `${API_BASE_URL}/brands`,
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

    return res.redirect("/brands");
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to create brand";

    const status = err.response?.status;

    const isDuplicate =
      status === 409 ||
      /already exists|exists|duplicate|in use|already in use/i.test(apiMsg);

    return res.status(400).render("brands-new", {
      error: apiMsg,
      name,
      description,
      nameError: isDuplicate ? apiMsg : null,
    });
  }
});

// Get brand edit
router.get("/:id/edit", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const brandId = req.params.id;

  try {
    const apiResponse = await axios.get(`${API_BASE_URL}/brands/${brandId}`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    const body = apiResponse.data;
    const data = body.data || {};
    const brand = data.brand;

    if (!brand) {
      return res.status(404).render("error", {
        message: "Brand not found",
        error: {},
      });
    }

    res.render("brands-edit", {
      error: null,
      brand,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    if (err.response?.status === 404) {
      return res.status(404).render("error", {
        message: "Brand not found",
        error: {},
      });
    }
    next(err);
  }
});

// Post update the brand
router.post("/:id/edit", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const brandId = req.params.id;
  const { name, description } = req.body;

  try {
    await axios.put(
      `${API_BASE_URL}/brands/${brandId}`,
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

    return res.redirect("/brands");
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to update brand";

    return res.status(400).render("brands-edit", {
      error: apiMsg,
      brand: { id: brandId, name, description },
    });
  }
});

// Post delete brand
router.post("/:id/delete", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const brandId = req.params.id;

  try {
    await axios.delete(`${API_BASE_URL}/brands/${brandId}`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    return res.redirect("/brands");
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    console.error("Admin delete error:", err.response?.data || err.message);

    let details = "";

    if (err.response && err.response.data && err.response.data.data) {
      details = err.response.data.data.result || "";
    }

    return res.status(400).render("error", {
      message: "Failed to delete brand",
      details,
      error: {},
    });
  }
});

module.exports = router;
