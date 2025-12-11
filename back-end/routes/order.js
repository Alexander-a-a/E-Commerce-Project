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
 * /order/admin:
 *   get:
 *     summary: Get all orders (Admin only)
 *     description: Returns all orders in the system. Only Admin users can access this endpoint.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Orders found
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
 *                       example: Orders found
 *                     orders:
 *                       type: array
 *                       items:
 *                         type: object
 *                         description: An order object with its items.
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can view all orders
 */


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

/**
 * @swagger
 * /order:
 *   get:
 *     summary: Get current user's orders
 *     description: Returns all orders belonging to the currently logged-in user.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Orders found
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
 *                       example: Orders found
 *                     orders:
 *                       type: array
 *                       items:
 *                         type: object
 *                         description: An order object with its items.
 *       401:
 *         description: Unauthorized - missing or invalid token
 */


// Get all orders for current user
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


/**
 * @swagger
 * /order/{id}:
 *   get:
 *     summary: Get an order by ID
 *     description: Returns a single order. Admin can view any order; a normal user can only view their own orders.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order found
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
 *                       example: Order found
 *                     order:
 *                       type: object
 *                       description: The order object with all its fields and items.
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - user not allowed to view this order
 *       404:
 *         description: Order not found
 */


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


/**
 * @swagger
 * /order/{id}:
 *   put:
 *     summary: Update order status (Admin only)
 *     description: Change the status of an order. Only Admin users can access this endpoint.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Order ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 description: New status for the order
 *                 example: Ordered
 *     responses:
 *       200:
 *         description: Order status updated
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
 *                       example: Order status updated
 *                     order:
 *                       type: object
 *                       description: The updated order object.
 *       400:
 *         description: Validation error or invalid status
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       403:
 *         description: Forbidden - only admins can update order status
 *       404:
 *         description: Order not found
 */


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