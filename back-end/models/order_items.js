module.exports = (sequelize, Sequelize) => {
    const OrderItems = sequelize.define('OrderItems', {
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
        priceAtPurchase: {
            type: Sequelize.DataTypes.FLOAT,
            allowNull: false
        }
    },{
        timestamps: true
    });

    OrderItems.associate = function(models) {
        OrderItems.belongsTo(models.Order, { foreignKey: 'orderId' });
        OrderItems.belongsTo(models.Products, { foreignKey: 'productId' });
    }
    return OrderItems
}