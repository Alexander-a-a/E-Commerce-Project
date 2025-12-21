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

// Get all users
router.get("/", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  try {
    const apiResponse = await axios.get(`${API_BASE_URL}/users`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    const usersRaw = apiResponse.data?.data?.users || [];
    const users = (usersRaw || []).map((u) => ({
      ...u,
      createdAtFormatted: formatDate(u.createdAt),
      updatedAtFormatted: formatDate(u.updatedAt),
    }));

    res.render("users", {
      users,
      error: null,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;
    console.error("Admin users list error", err.response?.data || err.message);
    next(err);
  }
});

// Get user details
router.get("/:id", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const userId = req.params.id;

  try {
    const apiResponse = await axios.get(`${API_BASE_URL}/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    const user = apiResponse.data?.data?.user;
    if (user) {
      user.createdAtFormatted = formatDate(user.createdAt);
      user.updatedAtFormatted = formatDate(user.updatedAt);
    }

    if (!user) {
      return res.status(404).render("error", {
        message: "User not found",
        error: {},
      });
    }

    return res.render("user-details", {
      error: null,
      user,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to load user";

    return res.status(400).render("error", {
      message: apiMsg,
      error: {},
    });
  }
});

// Get user edit page
router.get("/:id/edit", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const userId = req.params.id;

  try {
    const apiResponse = await axios.get(`${API_BASE_URL}/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    const user = apiResponse.data?.data?.user;

    if (!user) {
      return res.status(404).render("error", {
        message: "User not found",
        error: {},
      });
    }

    return res.render("user-edit", {
      error: null,
      user,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to load user";

    return res.status(400).render("error", {
      message: apiMsg,
      error: {},
    });
  }
});

// Edit user
router.post("/:id/edit", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const userId = req.params.id;
  const roleName = (req.body.roleName || "").trim();

  let user = null;

  try {
    const getRes = await axios.get(`${API_BASE_URL}/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    user = getRes.data?.data?.user;

    if (!user) {
      return res.status(404).render("error", {
        message: "User not found",
        error: {},
      });
    }

    await axios.put(
      `${API_BASE_URL}/users/${userId}`,
      {
        roleName,
      },
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

    return res.redirect(`/users/${userId}`);
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to update user role";

    const safeUser = { ...(user || { id: userId }), roleName };

    return res.status(400).render("user-edit", {
      error: apiMsg,
      user: safeUser,
    });
  }
});

module.exports = router;
