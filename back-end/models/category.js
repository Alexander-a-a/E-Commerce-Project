module.exports = (sequelize, Sequelize) => {
    const Category = sequelize.define('Category', {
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
            type: Sequelize.DataTypes.TEXT,
            allowNull: false
        }
    },{
        timestamps: true
    });

    Category.associate = function(models) {
        Category.hasMany(models.Products, { foreignKey: 'categoryId' });
    }
    return Category;
}