module.exports = (sequelize, Sequelize) => {
    const Users = sequelize.define('Users', {
        id: {
            type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        firstname: {
            type:  Sequelize.DataTypes.STRING,
            allowNull: false
        },
        lastname: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false
        },
        username: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        email: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        password: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false
        },
        address: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false
        },
        telephone: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false
        },
        roleId: {
            type: Sequelize.DataTypes.INTEGER,
            allowNull: false
        },
        membershipId: {
            type: Sequelize.DataTypes.INTEGER,
            allowNull: false
        },
        totalItemsPurchased: {
            type: Sequelize.DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        }
    },{
        timestamps: true
    });
    Users.associate = function(models) {
        Users.belongsTo(models.Roles, { foreignKey: 'roleId' });
        Users.belongsTo(models.Membership, { foreignKey: 'membershipId' });
        Users.hasOne(models.Cart, { foreignKey: 'userId' });
        Users.hasMany(models.Order, { foreignKey: 'userId' })
    }
    return Users;
}