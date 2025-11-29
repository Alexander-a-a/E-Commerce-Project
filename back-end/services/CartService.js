class CartService {
  constructor(db) {
    this.Cart = db.Cart;
    this.CartItems = db.Cart_items;
    this.Products = db.Products;
  }

  async getCartForUser(userId) {
    if (!userId) {
      const err = new Error("UserId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const userIdNorm = Number(userId);


  }

  async addItemToCart(userId, productId, quantity) {
    if (!userId) {
      const err = new Error("UserId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const userIdNorm = Number(userId);


    if (!productId) {
      const err = new Error("ProductId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const productIdNorm = Number(productId);

    if (!quantity) {
      const err = new Error("Quantity is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const quantityNorm = Number(quantity);


  }

  async updateCartItem(userId, productId, quantity) {
    if (!userId) {
      const err = new Error("UserId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const userIdNorm = Number(userId);


    if (!productId) {
      const err = new Error("ProductId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const productIdNorm = Number(productId);

    if (!quantity) {
      const err = new Error("Quantity is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const quantityNorm = Number(quantity);
  }

  async removeItemFromCart(userId, productId) {
    if (!userId) {
      const err = new Error("UserId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const userIdNorm = Number(userId);

    if (!productId) {
      const err = new Error("ProductId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const productIdNorm = Number(productId);


  }

  async clearCart(userId) {
    if (!userId) {
      const err = new Error("UserId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const userIdNorm = Number(userId);


  }
}

module.exports = CartService;
