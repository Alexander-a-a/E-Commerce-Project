require("dotenv").config();
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');


var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var authRouter = require('./routes/auth');
var productsRouter = require('./routes/products');
var brandsRouter = require('./routes/brands');
var membershipRouter = require('./routes/membership');
var orderRouter = require('./routes/orders');
var categoryRouter = require('./routes/categories');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.locals.API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

app.use(function (req, res, next) {
  res.locals.isAuthenticated = !!req.cookies.token;
  res.locals.userName = req.cookies.username || null;
  next();
});

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/auth', authRouter);
app.use('/products', productsRouter);
app.use('/brands',brandsRouter);
app.use('/orders', orderRouter);
app.use('/membership', membershipRouter);
app.use('/categories', categoryRouter);

// 404 handler: forward to error handler
app.use((req, res, next) => {
  next(createError(404));
});

// Central error handler
app.use((err, req, res, next) => {
  const status = err.status || err.httpStatus || 500;

  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  res.status(status);
  res.render('error'); // views/error.ejs
});

module.exports = app;
