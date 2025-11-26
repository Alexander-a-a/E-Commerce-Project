module.exports = (sequelize, Sequelize) => {
    const Order = sequelize.define('Order', {
        id: {
            type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        status: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false
        },
        total: {
            type: Sequelize.DataTypes.FLOAT,
            allowNull: false
        }
    },{
        timestamps: true
    });
    
    Order.associate = function(models) {
        Order.belongsTo(models.Users, { foreignKey: 'userId' });
        Order.hasMany(models.OrderItems, { foreignKey: 'orderId' });
    }
    return Order;
}