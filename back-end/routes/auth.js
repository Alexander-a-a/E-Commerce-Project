var express = require("express");
var router = express.Router();
const db = require("../models");
const UserService = require("../services/UserService");
const AuthService = require("../services/AuthService");
const userService = new UserService(db);
const authService = new AuthService(db, userService);

router.post("/login", async function (req, res, next) {
  try {
    const { user, token, tokenType, expiresIn } = await authService.login(req.body);

    return res.status(200).json({
      status: 'success',
      statuscode: 200,
      data: {
        result: 'You are logged in',
        id: user.id,
        email: user.email,
        username: user.username,
        token,
        tokenType,
        expiresIn
      }
    });
  } catch (err) {
    next(err);
  }
});

router.post("/register", async function (req, res, next) {
  try {
    const { user, token, tokenType, expiresIn } = await authService.signup(req.body);

    return res.status(201).json({
      status: 'success',
      statuscode: 201,
      data: {
        result: 'Signed up',
        user,
        token,
        tokenType,
        expiresIn
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;