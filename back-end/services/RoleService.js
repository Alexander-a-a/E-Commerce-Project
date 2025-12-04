class RoleService {
    constructor(db) {
        this.Roles = db.Roles
    }


    async ensureDefaultRoles() {
        const existingAdmin = await this.Roles.findOne({
            where: { name: 'Admin'}
        });

        if(!existingAdmin) {
            await this.Roles.create({
                name: 'Admin'
            });
        }


        const existingUser = await this.Roles.findOne({
            where: { name: 'User' }
        });

        if(!existingUser) {
            await this.Roles.create({
                name: 'User'
            });
        } 
    }
}

module.exports = RoleService;