var express = require("express");
var router = express.Router();
const isAuth = require("../middleware/middleware");
const isAdmin = require("../middleware/isAdmin");
const db = require("../models");
const CartService = require("../services/CartService");
const OrderService = require("../services/OrderService");

const cartService = new CartService(db);
const orderService = new OrderService(db, cartService);

// Get cart
router.get("/", isAuth, async function (req, res, next) {
  try {
    const userId = req.user.id;
    const cart = await cartService.getCartForUser(userId);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Cart found",
        cart: cart,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Add items to cart
router.post("/", isAuth, async function (req, res, next) {
  try {
    const userId = req.user.id;
    const newItem = await cartService.addItemToCart(userId, req.body);

    return res.status(201).json({
      status: "success",
      statuscode: 201,
      data: {
        result: "Item added",
        newItem: newItem,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Checkout cart and create order
router.post("/checkout/now", isAuth, async function(req, res, next) {
  try {
    const userId = req.user.id;

    const order = await orderService.createOrderFromCart(userId);

    return res.status(201).json({
      status: "success",
      statuscode: 201,
      data: {
        result: "Order created from cart",
        order: order,
      },
    });
  } catch (err) {
    next(err);
  }
}); 

// Delete item from cart
router.delete("/", isAuth, async function (req, res, next) {
  try {
    const userId = req.user.id;
    const deletedItem = await cartService.removeItemFromCart( userId, req.body.productId);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Item deleted",
        deletedItem: deletedItem,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Admin clear cart for user
router.delete("/:userId/clear", isAdmin, async function(req, res, next) {
  try {
    const userId = req.params.userId
    const deletedCart = await cartService.clearCartForUser(userId);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Cart cleared",
        deletedCart: deletedCart,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
