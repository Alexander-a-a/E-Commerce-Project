var express = require("express");
var router = express.Router();
var axios = require("axios");

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";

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
    const orders = data.orders || [];

    res.render("orders", {
      orders,
      error: null,
    });
  } catch (err) {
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
    const apiResponse = await axios.get(
      `${API_BASE_URL}/order/${orderId}`,
      {
        headers: {
          Authorization: `Bearer ${cookieToken}`,
        },
      }
    );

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
       const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to load order";

      return res.status(400).render("error", {
        message: apiMsg,
        error: {}
      })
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
    const apiMsg =
      err.response?.data?.data?.result ||
      err.response?.data?.message ||
      err.message ||
      "Failed to update order";

    return res.status(400).render("order-edit", {
      error: apiMsg,
      order: { id: orderId, status }
    });
  }
});

module.exports = router;
