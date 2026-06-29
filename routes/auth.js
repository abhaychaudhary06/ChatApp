const express = require('express');
const router = express.Router();
const User = require('../models/User');

router.get('/register', (req, res) => {
  res.render('register', { error: null });
});

router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({
      $or: [{ username }, { email: email.toLowerCase() }]
    });

    if (existingUser) {
      return res.render('register', { error: 'Username ya email already exists!' });
    }

    const user = new User({ username, email, password });
    await user.save();

    req.session.userId = user._id;
    req.session.username = user.username;

    res.redirect('/rooms');

  }  catch (error) {
  let msg = 'Kuch gadbad ho gayi, dobara try karo!';

  if (error.name === 'ValidationError') {
    const first = Object.values(error.errors)[0];
    msg = first.message;
  }
  res.render('register', { error: msg });
  }
});

router.get('/login', (req, res) => {
  res.render('login', { error: null });
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user || user.password !== password) {
      return res.render('login', { error: 'Email ya password galat hai!' });
    }

    req.session.userId = user._id;
    req.session.username = user.username;

    res.redirect('/rooms');

  } catch (error) {
    res.render('login', { error: 'Kuch gadbad ho gayi, dobara try karo!' });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) console.log(err);
    res.redirect('/login');
  });
});

module.exports = router;