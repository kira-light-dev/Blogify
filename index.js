const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const User = require('./models/user');
const blog = require('./models/blog');
const cookieParser = require('cookie-parser');
const { checkauth_cookie } = require('./middlewares/authentication');


const userRoutes = require('./routes/user');
const blogRoutes = require('./routes/blog');

const app = express();
const port = 8000;

mongoose.connect('mongodb://localhost:27017/blogging').then(e => {
    console.log('Connected to MongoDB');
}).catch(err => {
    console.error('MongoDB connection error:', err);
});

app.set('view engine', 'ejs');
app.set('views', path.resolve('./views'));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(checkauth_cookie('token'));
app.use(express.static(path.resolve('./public')));

app.get('/', async (req, res) => {
    const allBlogs = await blog.find({}).sort({ createdAt: -1 });
    res.render('home',{
        user: req.user
        ,blogs: allBlogs
    });
});

app.use('/user', userRoutes);
app.use('/blog', blogRoutes);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

