class RoleService {
    constructor(db) {
        this.Roles = db.Roles
    }


    async ensureDefaultRoles() {
        const existingAdmin = await this.Roles.findOne({
            where: { name: 'admin'}
        });

        if(!existingAdmin) {
            await this.Roles.create({
                name: 'admin'
            });
        }


        const existingUser = await this.Roles.findOne({
            where: { name: 'user' }
        });

        if(!existingUser) {
            await this.Roles.create({
                name: 'user'
            });
        } 
    }
}

module.exports = RoleService;