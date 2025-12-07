var express = require('express');
var router = express.Router();
const isAuth = require("../middleware/middleware");
const db = require("../models");
const MembershipService = require("../services/MembershipService");
const membershipService = new MembershipService(db);

// Get all
router.get('/', isAuth, async function(req, res, next) {
  try {
    const memberships = await membershipService.getAll();

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Memberships found",
        memberships: memberships,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Get one by id
router.get('/:id', isAuth, async function(req, res, next) {
  try {
    const membership = await membershipService.getById(req.params.id);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "Membership found",
        membership: membership,
      },
    });
  } catch (err) {
    next(err);
  }
});




module.exports = router;
