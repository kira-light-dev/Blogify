const { Router } = require('express');
const User = require('../models/user');

const router = Router();

router.get('/signin', (req, res) => {
    return res.render('signin');
});

router.get('/signup', (req, res) => {
    return res.render('signup');
});

router.post('/signin', async (req, res) => {
    const { email, password } = req.body;

    const token  =  await User.match_password_gen_token(email, password);
    try{
        return res.cookie('token', token, { httpOnly: true }).redirect('/');
    }catch(err){
        return res.render('signin', {
            error: 'Invalid email or password'
        });
    }
});

router.post('/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    await User.create({ username, email, password });
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.send('Signup failed');
  }
});

router.get('/logout', (req, res) => {
    res.clearCookie('token').redirect('/');
});

router.get('/profile', (req, res) => {
    if (!req.user) {
        return res.redirect('/user/signin');
    }
    return res.render('profile_info', {
        user: req.user
    });
});


module.exports = router;