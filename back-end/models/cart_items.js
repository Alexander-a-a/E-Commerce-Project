module.exports = (sequelize, Sequelize) => {
    const CartItems = sequelize.define('CartItems', {
        id: {
            type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        quantity: {
            type: Sequelize.DataTypes.INTEGER,
            allowNull: false
        },
        cartId: {
            type: Sequelize.DataTypes.INTEGER,
            allowNull: false
        },
        productId: {
            type: Sequelize.DataTypes.INTEGER,
            allowNull: false
        }
    },{
        timestamps: true
    });

    CartItems.associate = function(models) {
        CartItems.belongsTo(models.Cart, { foreignKey: 'cartId' });
        CartItems.belongsTo(models.Products, { foreignKey: 'productId' });
    }
    return CartItems;
}