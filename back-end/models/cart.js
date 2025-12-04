module.exports = (sequelize, Sequelize) => {
    const Cart = sequelize.define('Cart', {
        id: {
            type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        userId: {
            type: Sequelize.DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        timestamps: true
    });

    Cart.associate = function(models) {
        Cart.belongsTo(models.Users, { foreignKey: 'userId' });
        Cart.hasMany(models.CartItems, { foreignKey: 'cartId' });
    }

    return Cart;
}