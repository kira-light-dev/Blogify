const jwt = require('jsonwebtoken');
const secret = 'hello@world#123';

function generateToken(user) {
    const payload = {
        id: user._id,
        email: user.email,
        role: user.role,
    };

    return jwt.sign(payload, secret);
}

function verifyToken(token) {
    try {
        const decoded = jwt.verify(token, secret);
        return decoded;
    } catch (err) {
        return null;
    }
}

module.exports = {
    generateToken,
    verifyToken,
};
