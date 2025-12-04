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
        imageUrl: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false
        },
        quantity: {
            type: Sequelize.DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        isDeleted: {
            type: Sequelize.DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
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