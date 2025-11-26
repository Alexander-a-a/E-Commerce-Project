class MembershipService {
    constructor(db) {
        this.Membership = db.Membership;
    }

    async ensureDefaultMemberships() {
        const existingBronze = await this.Membership.findOne({
            where: { level: 'Bronze' }
        });

        if(!existingBronze) {
            await this.Membership.create({
                level: 'Bronze',
                discountPercent: 0
            });
        }


        const existingSilver = await this.Membership.findOne({
            where: { level: 'Silver' }
        });

        if(!existingSilver) {
            await this.Membership.create({
                level: 'Silver',
                discountPercent: 15
            });
        }

        const existingGold = await this.Membership.findOne({
            where: { level: 'Gold' }
        });

        if(!existingGold) {
            await this.Membership.create({
                level: 'Gold',
                discountPercent: 30
            })
        }
    }
}

module.exports = MembershipService;