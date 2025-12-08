class CartService {
  constructor(db) {
    this.Cart = db.Cart;
    this.CartItems = db.CartItems;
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

    if (!cart) {
      return { items: [], total: 0 };
    }

    const items = cart.CartItems.map((cartItem) => {
      const product = cartItem.Product;
      const lineTotal = Number(product.price) * cartItem.quantity;

      return {
        productId: product.id,
        name: product.name,
        price: Number(product.price),
        quantity: cartItem.quantity,
        lineTotal,
      };
    });

    const total = items.reduce((sum, item) => sum + item.lineTotal, 0);

    return { items, total };
  }

  async addItemToCart(userId, payload) {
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

    if (!payload) {
      const err = new Error("Payload is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const { productId, quantity } = payload;

    const productIdNorm = Number(productId);

    if (!productIdNorm) {
      const err = new Error("ProductId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!Number.isInteger(productIdNorm) || productIdNorm <= 0) {
      const err = new Error("ProductId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (quantity === undefined || quantity === null || quantity === "") {
      const err = new Error("Quantity is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const quantityNorm = Number(quantity);

    if (!Number.isInteger(quantityNorm) || quantityNorm <= 0) {
      const err = new Error("Quantity must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const existingProduct = await this.Products.findOne({
      where: { id: productIdNorm },
    });

    if (!existingProduct) {
      const err = new Error("No product found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    if (existingProduct.isDeleted === true || existingProduct.quantity <= 0) {
      const err = new Error("Product out of stock");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }
    let cart = await this.Cart.findOne({
      where: { userId: userIdNorm },
    });

    if (!cart) {
      cart = await this.Cart.create({
        userId: userIdNorm
      });
    }

    const existingCartItem = await this.CartItems.findOne({
      where: {
        cartId: cart.id,
        productId: productIdNorm,
      },
    });

    let newQuantity;

    if (existingCartItem === null) {
      newQuantity = quantityNorm;
    } else {
      newQuantity = existingCartItem.quantity + quantityNorm;
    }

    if (newQuantity > existingProduct.quantity) {
      const err = new Error("Not enough stock");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    let savedCartItem;

    if (existingCartItem === null) {
      savedCartItem = await this.CartItems.create({
        cartId: cart.id,
        productId: productIdNorm,
        quantity: newQuantity
      });
    } else {
      savedCartItem = await existingCartItem.update({
        quantity: newQuantity
      });
    }

    return this.getCartForUser(userIdNorm);
  }

  async removeItemFromCart(userId, productId) {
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


    if (!productId) {
      const err = new Error("ProductId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const productIdNorm = Number(productId);


    
    if (!Number.isInteger(productIdNorm) || productIdNorm <= 0) {
      const err = new Error("ProductId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }


    const cart = await this.Cart.findOne({
      where: { 
        userId: userIdNorm,
       },
    });

    if (!cart) {
      const err = new Error("No cart found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    const existingCartItem = await this.CartItems.findOne({
      where: {
        cartId: cart.id,
        productId: productIdNorm,
      },
    });

    if (!existingCartItem) {
      const err = new Error("Item not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    await existingCartItem.destroy();

    return this.getCartForUser(userIdNorm);

  }

  async clearCartForUser(userId) {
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
      where: { 
        userId: userIdNorm,
       },
    });

    if (!cart) {
      return { cleared: false, reason: "No cart found for this user" };
    }

    await this.CartItems.destroy({
      where: { cartId: cart.id }
    });

    return { cleared: true };
  }
}

module.exports = CartService;
