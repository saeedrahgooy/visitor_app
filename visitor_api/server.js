const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const Customer = require('./models/Customers');
const User = require('./models/User');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// اتصال به MongoDB
mongoose.connect('mongodb://localhost:27017/visitor_app');
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'خطا در اتصال به دیتابیس:'));
db.once('open', () => {
  console.log('connection success to MongoDB ');
});

// Middleware بررسی JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) return res.status(401).json({ success: false, message: 'توکن وجود ندارد' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ success: false, message: 'توکن نامعتبر است' });
    req.user = user;
    next();
  });
}

// ثبت‌نام کاربر
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ success: false, message: 'نام کاربری و رمز عبور الزامی است' });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashedPassword });
    await newUser.save();
    res.json({ success: true, message: 'ثبت‌ نام موفقیت‌آمیز بود' });
  } catch (err) {
    console.error('خطا در ثبت‌ نام:', err);
    res.status(500).json({ success: false, message: 'خطا در ثبت‌ نام' });
  }
});

// ورود کاربر و تولید توکن
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ success: false, message: 'نام کاربری و رمز عبور الزامی است' });

  try {
    const user = await User.findOne({ username });
    if (!user)
      return res.status(401).json({ success: false, message: 'کاربر یافت نشد' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'رمز عبور اشتباه است' });

    const token = jwt.sign(
      { userId: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    res.json({ success: true, message: 'ورود موفقیت‌آمیز بود', token });
  } catch (err) {
    console.error('خطا در ورود:', err);
    res.status(500).json({ success: false, message: 'خطا در ورود' });
  }
});

// دریافت مشتریان فقط برای کاربر لاگین‌شده
app.get('/api/customers', authenticateToken, async (req, res) => {
  try {
    const customers = await Customer.find({ userId: req.user.userId }).sort({ _id: -1 });
    res.json({ success: true, customers });
  } catch (err) {
    console.error('خطا در دریافت مشتریان:', err);
    res.status(500).json({ success: false, message: 'خطا در دریافت مشتریان' });
  }
});

// افزودن مشتری جدید
app.post('/api/customers', authenticateToken, async (req, res) => {
  const { name, phone, address } = req.body;
  if (!name || !phone)
    return res.status(400).json({ success: false, message: 'نام و شماره الزامی است' });

  try {
    const newCustomer = new Customer({
      name,
      phone,
      address,
      userId: req.user.userId,
    });
    await newCustomer.save();
    res.json({ success: true, customer: newCustomer });
  } catch (err) {
    console.error('خطا در افزودن مشتری:', err);
    res.status(500).json({ success: false, message: 'خطا در افزودن مشتری' });
  }
});

// اجرای سرور
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});