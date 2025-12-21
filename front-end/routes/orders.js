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

// Get all Orders
router.get("/", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  try {
    const apiResponse = await axios.get(`${API_BASE_URL}/order/admin`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    const body = apiResponse.data;
    const data = body.data || {};
    const orders = (data.orders || []).map((o) => ({
      ...o,
      createdAtFormatted: formatDate(o.createdAt),
      updatedAtFormatted: formatDate(o.updatedAt)
    }))

    res.render("orders", {
      orders,
      error: null,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    console.error("Admin orders list error", err.response?.data || err.message);
    next(err);
  }
});

// Get order details
router.get("/:id", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const orderId = req.params.id;

  try {
    const apiResponse = await axios.get(`${API_BASE_URL}/order/${orderId}`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    const body = apiResponse.data;
    const data = body.data || {};
    const order = data.order;
    if (order) {
      order.createdAtFormatted = formatDate(order.createdAt);
      order.updatedAtFormatted = formatDate(order.updatedAt);
    }

    if (!order) {
      return res.status(404).render("error", {
        message: "Order not found",
        error: {},
      });
    }

    res.render("order-details", {
      error: null,
      order,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    if (err.response?.status === 404) {
      return res
        .status(404)
        .render("error", { message: "Order not found", error: {} });
    }
    next(err);
  }
});

// Edit order page
router.get("/:id/edit", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const orderId = req.params.id;

  try {
    const apiResponse = await axios.get(`${API_BASE_URL}/order/${orderId}`, {
      headers: {
        Authorization: `Bearer ${cookieToken}`,
      },
    });

    const body = apiResponse.data;
    const data = body.data || {};
    const order = data.order;

    if (!order) {
      return res.status(404).render("error", {
        message: "Order not found",
        error: {},
      });
    }

    return res.render("order-edit", {
      error: null,
      order,
    });
  } catch (err) {
    if (handleAuthFail(res, err)) return;

    if (err.response?.status === 404) {
      return res
        .status(404)
        .render("error", { message: "Order not found", error: {} });
    }

    const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to load order";

    return res.status(400).render("error", {
      message: apiMsg,
      error: {},
    });
  }
});

// Post update order status
router.post("/:id/edit", async function (req, res, next) {
  const cookieToken = req.cookies.token;

  if (!cookieToken) {
    return res.redirect("/auth/login");
  }

  const orderId = req.params.id;
  const { status } = req.body;

  try {
    await axios.put(
      `${API_BASE_URL}/order/${orderId}`,
      {
        status,
      },
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

    return res.redirect(`/orders/${orderId}`);
  } catch (err) {
    if (handleAuthFail(res, err)) return;
    
    const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to update order";

    return res.status(400).render("order-edit", {
      error: apiMsg,
      order: { id: orderId, status },
    });
  }
});

module.exports = router;
