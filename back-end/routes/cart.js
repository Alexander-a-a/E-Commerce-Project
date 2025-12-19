var express = require("express");
var router = express.Router();
const isAuth = require("../middleware/middleware");
const isAdmin = require("../middleware/isAdmin");
const db = require("../models");
const CartService = require("../services/CartService");
const OrderService = require("../services/OrderService");

const cartService = new CartService(db);
const orderService = new OrderService(db, cartService);

/**
 * @swagger
 * tags:
 *   name: Cart
 *   description: Shopping cart operations for logged-in users
 */

/**
 * @swagger
 * /cart:
 *   get:
 *     summary: Get current user's cart
 *     description: Returns the cart for the currently logged-in user.
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     result:
 *                       type: string
 *                       example: Cart found
 *                     cart:
 *                       type: object
 *                       description: The current user's cart with all its fields.
 *       401:
 *         description: Unauthorized - missing or invalid token
 */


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


/**
 * @swagger
 * /cart:
 *   post:
 *     summary: Add an item to the cart
 *     description: Adds a product to the current user's cart. If the product already exists in the cart, its quantity is increased.
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - quantity
 *             properties:
 *               productId:
 *                 type: integer
 *                 example: 1
 *               quantity:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Item added to cart
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 201
 *                 data:
 *                   type: object
 *                   properties:
 *                     result:
 *                       type: string
 *                       example: Item added
 *                     cart:
 *                       type: object
 *                       description: Updated cart after adding the item.
 *       400:
 *         description: Validation error or missing fields
 *       401:
 *         description: Unauthorized - missing or invalid token
 */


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
        cart: newItem,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /cart/checkout/now:
 *   post:
 *     summary: Checkout the current cart
 *     description: Checks out the current user's cart and creates an order.
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Order created from cart
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 201
 *                 data:
 *                   type: object
 *                   properties:
 *                     result:
 *                       type: string
 *                       example: Order created from cart
 *                     order:
 *                       type: object
 *                       description: The created order with all its fields.
 *       400:
 *         description: Validation error, empty cart or not allowed to checkout
 *       401:
 *         description: Unauthorized - missing or invalid token
 */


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


/**
 * @swagger
 * /cart:
 *   delete:
 *     summary: Remove an item from the cart
 *     description: Removes a product from the current user's cart.
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: Item removed from the cart
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     result:
 *                       type: string
 *                       example: Item removed from the cart
 *                     cart:
 *                       type: object
 *                       description: Updated cart after removing the item.
 *       400:
 *         description: Validation error or missing fields
 *       401:
 *         description: Unauthorized - missing or invalid token
 */


// Delete item from cart
router.delete("/", isAuth, async function (req, res, next) {
  try {
    const userId = req.user.id;
    const deletedItem = await cartService.removeItemFromCart( userId, req.body.productId);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Item removed from the cart",
        cart: deletedItem,
      },
    });
  } catch (err) {
    next(err);
  }
});


/**
 * @swagger
 * /cart/{userId}/clear:
 *   delete:
 *     summary: Clear a user's cart (Admin only)
 *     description: Clears all items from the specified user's cart. Only Admin users can access this endpoint.
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID whose cart should be cleared
 *     responses:
 *       200:
 *         description: Cart cleared for user
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     result:
 *                       type: string
 *                       example: Cart cleared for user
 *                     cart:
 *                       type: object
 *                       description: Information about the clear operation.
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can clear user carts
 *       404:
 *         description: Cart not found for user
 */


// Admin clear cart for user
router.delete("/:userId/clear", isAdmin, async function(req, res, next) {
  try {
    const userId = req.params.userId
    const deletedCart = await cartService.clearCartForUser(userId);

    if (!deletedCart) {
      return res.status(404).json({
        status: "error",
        statuscode: 404,
        data: {
          result: "Cart not found for user"
        }
      });
    }

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Cart cleared for user",
        cart: deletedCart,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
