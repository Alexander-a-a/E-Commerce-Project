module.exports = (sequelize, Sequelize) => {
    const Brand = sequelize.define('Brand', {
        id: {
            type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        name: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        description: {
            type: Sequelize.DataTypes.STRING,
            allowNull: true
        }
    },{
        timestamps: true
    });

    Brand.associate = function(models) {
        Brand.hasMany(models.Products, { foreignKey: 'brandId' });
    }
    return Brand;
}