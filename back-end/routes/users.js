var express = require('express');
var router = express.Router();
const isAdmin = require("../middleware/isAdmin");
const db = require("../models");
const UserService = require("../services/UserService");
const RoleService = require("../services/RoleService");

const roleService = new RoleService(db);
const userService = new UserService(db, roleService);

// Update the user role
router.put('/:id', isAdmin, async function(req, res, next) {
  try {
    const { roleName } = req.body;

    const updatedUser = await userService.changeUserRoles(req.params.id, roleName);

    return res.status(200).json({
      status: "success",
      statuscode: 200,
      data: {
        result: "User role updated",
        user: updatedUser,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
