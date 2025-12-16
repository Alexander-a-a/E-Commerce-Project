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
      where: { id: membershipIdNorm },
    });

    if (!membership) {
      const err = new Error("Membership not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }

    return membership;
  }

  async update(id, payload) {
    if (!id) {
      const err = new Error("Membership id is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const idNorm = Number(id);

    if (!Number.isInteger(idNorm) || idNorm <= 0) {
      const err = new Error("MembershipId must be a positive integer");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (!payload) {
      const err = new Error("Payload is required");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const { level, discountPercent } = payload;

    if (typeof level !== "undefined") {
      const err = new Error("Level cannot be updated");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    if (typeof discountPercent === "undefined") {
      const err = new Error("Nothing to update");
      err.httpStatus = 400;
      err.code = "APP_BAD_REQUEST";
      throw err;
    }

    const membership = await this.Membership.findOne({
      where: { id: idNorm },
    });

    if (!membership) {
      const err = new Error("Membership not found");
      err.httpStatus = 404;
      err.code = "APP_NOT_FOUND";
      throw err;
    }


   
      const raw = String(discountPercent).trim();

      if (raw === "") {
        const err = new Error("DiscountPercent cannot be empty");
        err.httpStatus = 400;
        err.code = "APP_BAD_REQUEST";
        throw err;
      }

      const discountNorm = Number(raw);

      if (
        !Number.isFinite(discountNorm) ||
        discountNorm < 0 ||
        discountNorm > 100
      ) {
        const err = new Error("DiscountPercent must be between 0 and 100");
        err.httpStatus = 400;
        err.code = "APP_BAD_REQUEST";
        throw err;
      }
      membership.discountPercent = discountNorm;
    

    await membership.save();

    return membership;
  }
}

module.exports = MembershipService;
