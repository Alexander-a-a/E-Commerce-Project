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


        const existingCustomer = await this.Roles.findOne({
            where: { name: 'customer' }
        });

        if(!existingCustomer) {
            await this.Roles.create({
                name: 'customer'
            });
        } 
    }
}

module.exports = RoleService;