const crypto = require("node:crypto");
class OrderService {
  constructor(db, cartService) {
    this.Order = db.Order;
    this.OrderItems = db.OrderItems;
    this.Users = db.Users;
    this.Membership = db.Membership;
    this.Products = db.Products;
    this.Cart = db.Cart;
    this.CartItems = db.CartItems;
    this.cartService = cartService;
  }

  static generateOrderNumber() {
    return crypto.randomBytes(4).toString("hex");
  }

  async getUserOrders(userId) {
    if (!userId) {
      const err = new Error("UserId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const userIdNorm = Number(userId);

    if (!Number.isInteger(userIdNorm) || userIdNorm <= 0) {
      const err = new Error("UserId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const orders = await this.Order.findAll({
      where: { userId: userIdNorm },
      include: [
        {
          model: this.OrderItems,
          include: [
            {
              model: this.Products,
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return orders;
  }

  async createOrderFromCart(userId) {
    if (!userId) {
      const err = new Error("UserId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const userIdNorm = Number(userId);

    if (!Number.isInteger(userIdNorm) || userIdNorm <= 0) {
      const err = new Error("UserId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const cart = await this.Cart.findOne({
      where: { userId: userIdNorm },
      include: [
        {
          model: this.CartItems,
          include: [
            {
              model: this.Products,
            },
          ],
        },
      ],
    });

    if (!cart || !cart.CartItems || cart.CartItems.length === 0) {
      const err = new Error("Cannot checkout an empty cart");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    let totalItems = 0;
    let totalBeforeDiscount = 0;

    for (let i = 0; i < cart.CartItems.length; i++) {
      const cartItem = cart.CartItems[i];

      const product = cartItem.Product;

      if (cartItem.quantity > product.quantity) {
        const err = new Error("Not enough stock");
        err.httpStatus = 400;
        err.code = "APP_BAD_REQUEST";
        throw err;
      }

      totalItems += cartItem.quantity;

      totalBeforeDiscount += cartItem.quantity * Number(product.price);
    }

    const user = await this.Users.findOne({
      where: { id: userIdNorm },
      include: [
        {
          model: this.Membership,
        },
      ],
    });

    if (!user) {
      const err = new Error("User not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const memberShip = user.Membership;

    if (!memberShip) {
      const err = new Error("Membership not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const discountPercent = memberShip.discountPercent;

    const discountRaw = totalBeforeDiscount * (discountPercent / 100);
    const discountAmount = Number(discountRaw.toFixed(2));

    const totalAfterRaw = totalBeforeDiscount - discountAmount;
    const totalAfterDiscount = Number(totalAfterRaw.toFixed(2));

    const membershipAtPurchase = memberShip.level;

    const orderNumber = OrderService.generateOrderNumber();

    const order = await this.Order.create({
      userId: userIdNorm,
      orderNumber: orderNumber,
      status: "In Progress",
      membershipAtPurchase: membershipAtPurchase,
      totalBeforeDiscount: totalBeforeDiscount,
      discountAmount: discountAmount,
      totalAfterDiscount: totalAfterDiscount,
    });

    const itemsSummary = [];

    for (const cartItem of cart.CartItems) {
      const product = cartItem.Product;
      const priceAtPurchase = Number(product.price);
      const lineTotal = cartItem.quantity * priceAtPurchase;

      await this.OrderItems.create({
        orderId: order.id,
        productId: product.id,
        quantity: cartItem.quantity,
        priceAtPurchase: priceAtPurchase,
      });

      const newStock = product.quantity - cartItem.quantity;
      product.quantity = newStock;
      await product.save();

      itemsSummary.push({
        productId: product.id,
        name: product.name,
        quantity: cartItem.quantity,
        priceAtPurchase: priceAtPurchase,
        lineTotal: lineTotal,
      });
    }

    const previousTotal = user.totalItemsPurchased || 0;
    const newTotalItems = previousTotal + totalItems;

    let newMembershipLevel = memberShip.level;

    if (newTotalItems >= 30) {
      newMembershipLevel = "Gold";
    } else if (newTotalItems > 15) {
      newMembershipLevel = "Silver";
    } else {
      newMembershipLevel = "Bronze";
    }

    const newMembership = await this.Membership.findOne({
      where: { level: newMembershipLevel },
    });

    if (newMembership) {
      user.totalItemsPurchased = newTotalItems;
      user.membershipId = newMembership.id;
      await user.save();
    }

    await this.cartService.clearCartForUser(userIdNorm);

    return {
      orderNumber: order.orderNumber,
      status: order.status,
      membershipAtPurchase,
      totalBeforeDiscount,
      discountAmount,
      totalAfterDiscount,
      items: itemsSummary,
    };
  }

  async getOrderById(orderId, payload) {
    if (!orderId) {
      const err = new Error("OrderId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!payload) {
      const err = new Error("Payload is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const orderIdNorm = Number(orderId);

    if (!Number.isInteger(orderIdNorm) || orderIdNorm <= 0) {
      const err = new Error("OrderId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const { id, name } = payload;

    if (!id) {
      const err = new Error("Id is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const idNorm = Number(id);

    if (!Number.isInteger(idNorm) || idNorm <= 0) {
      const err = new Error("Id must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const roleNameNorm = (name || "").trim();

    if (!roleNameNorm) {
      const err = new Error("Role name is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const order = await this.Order.findOne({
      where: { id: orderIdNorm },
      include: [
        {
          model: this.OrderItems,
          include: [{ model: this.Products }],
        },
        {
          model: this.Users,
          attributes: { exclude: ["password"] },
        },
      ],
    });

    if (!order) {
      const err = new Error("No order found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const isAdmin = roleNameNorm === "Admin";

    if (!isAdmin && order.userId !== idNorm) {
      const err = new Error("Not allowed to view this order");
      err.httpStatus = 403;
      err.code = "APP_NOT_AUTHORIZED";
      throw err;
    }

    return order;
  }

  async getAllOrders() {
    const orders = await this.Order.findAll({
      include: [
        {
          model: this.OrderItems,
          include: [{ model: this.Products }],
        },
        {
          model: this.Users,
          attributes: { exclude: ["password"] },
        },
      ],
      order: [["createdAt", "ASC"]],
    });

    return orders;
  }

  async updateOrderStatus(orderId, newStatus, payload) {
    if (!orderId) {
      const err = new Error("OrderId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const orderIdNorm = Number(orderId);

    if (!Number.isInteger(orderIdNorm) || orderIdNorm <= 0) {
      const err = new Error("OrderId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const newStatusNorm = (newStatus || "").trim();

    if (!newStatusNorm) {
      const err = new Error("NewStatus is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const allowedStatuses = ["In Progress", "Ordered", "Completed"];

    if (!allowedStatuses.includes(newStatusNorm)) {
      const err = new Error("Invalid status");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!payload) {
      const err = new Error("Payload is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const { name } = payload;

    const roleNameNorm = (name || "").trim();

    if (!roleNameNorm) {
      const err = new Error("Role name is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const isAdmin = roleNameNorm === "Admin";

    if (!isAdmin) {
      const err = new Error("Not allowed to change order status");
      err.httpStatus = 403;
      err.code = "APP_NOT_AUTHORIZED";
      throw err;
    }

    const order = await this.Order.findOne({
      where: { id: orderIdNorm },
      include: [
        {
          model: this.OrderItems,
          include: [
            {
              model: this.Products,
            },
          ],
        },
      ],
    });

    if (!order) {
      const err = new Error("Order not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    order.status = newStatusNorm;

    await order.save();

    return order;
  }
}

module.exports = OrderService;
