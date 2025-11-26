module.exports = (sequelize, Sequelize) => {
    const Membership = sequelize.define('Membership',{
        id: {
            type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        level: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        discountPercent: {
            type: Sequelize.DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        }
    },{
        timestamps: true
    });

    Membership.associate = function(models) {
        Membership.hasMany(models.Users, { foreignKey: 'membershipId' });
    }
    return Membership;
}