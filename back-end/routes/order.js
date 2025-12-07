var express = require("express");
var router = express.Router();
const isAuth = require("../middleware/middleware");
const isAdmin = require("../middleware/isAdmin");
const db = require("../models");
const CartService = require("../services/CartService");
const OrderService = require("../services/OrderService");
const cartService = new CartService(db);
const orderService = new OrderService(db, cartService);

// Get all orders Admin only
router.get("/admin", isAdmin, async function (req, res, next) {
  try {
    const orders = await orderService.getAllOrders();

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Orders found",
        orders: orders,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Get all user specific orders by id
router.get("/", isAuth, async function (req, res, next) {
  try {
    const userId = req.user.id;
    const orders = await orderService.getUserOrders(userId);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Orders found",
        orders: orders,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Get order by id
router.get("/:id", isAuth, async function (req, res, next) {
  try {
    const userId = req.user.id;
    const roleName = req.user.name;
    const order = await orderService.getOrderById(req.params.id, {
      id: userId,
      name: roleName,
    });

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Order found",
        order: order,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Change order status
router.put("/:id", isAdmin, async function (req, res, next) {
  try {
    const roleName = req.user.name;
    const { status } = req.body;
    const updatedOrder = await orderService.updateOrderStatus(
        req.params.id,  
        status,
       { name: roleName}
    );

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Order status updated",
        order: updatedOrder,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;