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

// Get all Memberships
router.get("/", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  try {
    const apiResponse = await axios.get(`${API_BASE_URL}/membership`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    const membershipsRaw = apiResponse.data?.data?.memberships || [];
    const memberships = (membershipsRaw || []).map((m) => ({
      ...m,
      createdAtFormatted: formatDate(m.createdAt),
      updatedAtFormatted: formatDate(m.updatedAt),
    }));

    res.render("membership", {
      memberships,
      error: null,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;
    console.error(
      "Admin memberships list error",
      err.response?.data || err.message
    );
    next(err);
  }
});

// Get membership details
router.get("/:id", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const membershipId = req.params.id;

  try {
    const apiResponse = await axios.get(
      `${API_BASE_URL}/membership/${membershipId}`,
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

    const membership = apiResponse.data?.data?.membership;
    if (membership) {
      membership.createdAtFormatted = formatDate(membership.createdAt);
      membership.updatedAtFormatted = formatDate(membership.updatedAt);
    }

    if (!membership) {
      return res.status(404).render("error", {
        message: "Membership not found",
        error: {},
      });
    }

    return res.render("membership-details", {
      error: null,
      membership,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to load membership";

    return res.status(400).render("error", {
      message: apiMsg,
      error: {},
    });
  }
});

// Get membership edit page
router.get("/:id/edit", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const membershipId = req.params.id;

  try {
    const apiResponse = await axios.get(
      `${API_BASE_URL}/membership/${membershipId}`,
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

    const membership = apiResponse.data?.data?.membership;

    if (!membership) {
      return res.status(404).render("error", {
        message: "Membership not found",
        error: {},
      });
    }

    return res.render("membership-edit", {
      error: null,
      membership,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to load membership";

    return res.status(400).render("error", {
      message: apiMsg,
      error: {},
    });
  }
});

// Edit memberhip
router.post("/:id/edit", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const membershipId = req.params.id;
  const { discountPercent } = req.body;

  try {
    await axios.put(
      `${API_BASE_URL}/membership/${membershipId}`,
      {
        discountPercent,
      },
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

    return res.redirect(`/membership/${membershipId}`);
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to update membership";

    return res.status(400).render("membership-edit", {
      error: apiMsg,
      membership: { id: membershipId, discountPercent },
    });
  }
});

module.exports = router;
