var express = require('express');
var axios = require('axios');
var router = express.Router();

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';


router.get('/login', function (req, res) {
    if (req.cookies.token) {
        return res.redirect('/products');
    }

    res.render('login', { error: null });
});


router.post('/login', async function (req, res, next) {
    const { email, password } = req.body;

    try {
        const apiResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
            email,
            password
        });

        const body = apiResponse.data;
        const data = body.data || {};
        const token = data.token;
        const user = {
            id: data.id,
            email: data.email,
            username: data.username,
            roleName: data.roleName
        };

        if (!token || !user.id) {
            return res.render('login', {
                error: 'Login failed: missing token or user data'
            });
        }

        if (user.roleName && user.roleName !== 'Admin') {
            return res.render('login', {
                error: 'Not authorized: admin only'
            });
        }

        const TWO_HOURS = 1000 * 60 * 60 * 2

        res.cookie('token', token, {
            httpOnly: true,
            maxAge : TWO_HOURS,
        });

        res.cookie('username', user.userName || user.email , {
            maxAge: TWO_HOURS,
        });

        return res.redirect('/products');

    } catch (err) {
    return res.render('login', {
      error: 'Invalid email/password or not an admin user.',
    });
  }
});



router.get('/logout', function (req, res) {
  res.clearCookie('token');
  res.clearCookie('username');
  res.redirect('/auth/login');
})

module.exports = router;