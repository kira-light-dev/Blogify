const { Router } = require('express');
const Blog = require('../models/blog');
const multer = require('multer');
const path = require('path');
const User = require('../models/user');

const router = Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.resolve('./public/uploads'));
  },
  filename: function (req, file, cb) {
    const filename = `${Date.now()}-${file.originalname}`;
    cb(null, filename);
  },
});

const upload = multer({storage: storage});

/* ---------- GET ADD BLOG PAGE ---------- */
router.get('/add-blog', (req, res) => {
  if (!req.user) {
    return res.redirect('/user/signin');
  }

  return res.render('addblog', {
    user: req.user,
  });
});

router.get('/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('createdBy');
    //console.log(blog.createdBy);

    if (!blog) {
      return res.status(404).send('Blog not found');
    }
    return res.render('bloginfo', {
      blog,
      user: req.user,
    });
  } catch (err) {
    console.error('Error fetching blog:', err);
    return res.status(500).send('Internal Server Error');
  } 
});


router.post('/', upload.single('image'), async (req, res) => {
  try {
    if (!req.user) {
      return res.redirect('/user/signin');
    }

    const blog = await Blog.create({
      title: req.body.title,
      content: req.body.content,
      imageURL: req.file ? `/uploads/${req.file.filename}` : null,
      createdBy: req.user._id,
    });

    // 🔥 THIS LINE FIXES THE ERROR
    return res.redirect(`/`);

  } catch (err) {
    console.error('Error creating blog:', err);
    return res.status(500).send('Internal Server Error');
  }
});

router.post('/delete/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        await Blog.findByIdAndDelete(userId);
        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.send('User deletion failed');
    }   
});

module.exports = router;
