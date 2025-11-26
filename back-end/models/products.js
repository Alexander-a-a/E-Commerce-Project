module.exports = (sequelize, Sequelize) => {
    const Products = sequelize.define('Products', {
        id: {
            type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        name: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false
        },
        price: {
            type: Sequelize.DataTypes.FLOAT,
            allowNull: false
        },
        description: {
            type: Sequelize.DataTypes.TEXT,
            allowNull: false
        },
        image: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false
        }
    },{
        timestamps: true
    });

    Products.associate = function(models) {
        Products.belongsTo (models.Category, { foreignKey: 'categoryId' });
        Products.hasMany(models.OrderItems, { foreignKey: 'productId' });
        Products.belongsTo(models.Brand, { foreignKey: 'brandId' });
        Products.hasMany(models.CartItems, { foreignKey: 'productId' });
    }
    return Products;
}