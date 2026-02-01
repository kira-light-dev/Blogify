const User = require('../models/user');
const { verifyToken } = require('../services/auth');

function checkauth_cookie(cookieName) {
  return async (req, res, next) => {
    const token = req.cookies[cookieName];
    if (!token) return next();

    const payload = verifyToken(token);
    if (!payload) return next();

    const user = await User.findById(payload.id);
    if (!user) return next(); // 🔥 user deleted → ignore token

    req.user = user;
    next();
  };
}
module.exports = { checkauth_cookie };
