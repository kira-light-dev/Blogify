const { createHmac, randomBytes } = require('crypto');
const { Schema, model } = require('mongoose');
const { generateToken } = require('../services/auth');


const userSchema = new Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    salt: { type: String },
    password: { type: String, required: true },
    profileimageURL: {
        type: String,
        default: './images/default.png',
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user',
    }
}, { timestamps: true });

userSchema.pre('save', function (next) {
    if (!this.isModified('password')) return next();

    const salt = randomBytes(16).toString('hex');
    const hashedPassword = createHmac('sha256', salt).
    update(this.password).digest('hex');

    this.salt = salt;
    this.password = hashedPassword;  
});

userSchema.static('match_password_gen_token', async function (email, password) {
    const user = await this.findOne({ email });
    if (!user) {
        throw new Error('User not found');
    }

    const hashedpass = createHmac('sha256', user.salt)
    .update(password).digest('hex');

    if (hashedpass !== user.password) {
        throw new Error('Invalid password');
    }

    const token = generateToken(user);

    console.log('Generated Token:', token);
    return token;
});

module.exports = model('user', userSchema);