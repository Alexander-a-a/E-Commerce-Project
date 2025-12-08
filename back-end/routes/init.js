var express = require("express");
var router = express.Router();
const db = require('../models');
const MembershipService = require('../services/MembershipService');
const RoleService = require('../services/RoleService');
const UserService = require('../services/UserService');
const InitService = require('../services/InitService');

const membershipService = new MembershipService(db);
const roleService = new RoleService(db);
const userService = new UserService(db);
const initService = new InitService(db, membershipService, roleService, userService);


router.post("/", async function (req, res, next) {
  try {
    const result = await initService.init();
    return res.status(200).json({
        status: 'success',
        statuscode: 200,
        data: {
          result: "Data seeded",
          data: result
        }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
