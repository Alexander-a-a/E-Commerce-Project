module.exports = (sequelize, Sequelize) => {
    const Roles = sequelize.define('Roles', {
        id: {
            type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        name: {
            type:  Sequelize.DataTypes.STRING,
            allowNull: false,
            unique: true
        }

    },{
        timestamps: true
    });

    Roles.associate = function(models) {
        Roles.hasMany(models.Users, { foreignKey: 'roleId' });
    }
    return Roles;
}