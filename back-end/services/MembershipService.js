class MembershipService {
  constructor(db) {
    this.Membership = db.Membership;
  }

  async ensureDefaultMemberships() {
    const existingBronze = await this.Membership.findOne({
      where: { level: "Bronze" },
    });

    if (!existingBronze) {
      await this.Membership.create({
        level: "Bronze",
        discountPercent: 0,
      });
    }

    const existingSilver = await this.Membership.findOne({
      where: { level: "Silver" },
    });

    if (!existingSilver) {
      await this.Membership.create({
        level: "Silver",
        discountPercent: 15,
      });
    }

    const existingGold = await this.Membership.findOne({
      where: { level: "Gold" },
    });

    if (!existingGold) {
      await this.Membership.create({
        level: "Gold",
        discountPercent: 30,
      });
    }
  }

  async getAll() {
    const memberships = await this.Membership.findAll({});

    return memberships;
  }

  async getById(membershipId) {
    if (!membershipId) {
      const err = new Error("MembershipId is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const membershipIdNorm = Number(membershipId);

    if (!Number.isInteger(membershipIdNorm) || membershipIdNorm <= 0) {
      const err = new Error("MembershipId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const membership = await this.Membership.findOne({
        where: { id: membershipIdNorm }
    });

    if (!membership) {
      const err = new Error("Membership not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    return membership;
  }
}

module.exports = MembershipService;
