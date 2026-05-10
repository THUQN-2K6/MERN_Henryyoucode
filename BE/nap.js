const express = require('express');
const router = express.Router();
const argon2 = require('argon2'); // Dùng để mã hóa mật khẩu
const jwt = require('jsonwebtoken'); // Dùng để tạo token đăng nhập

const User = require('../models/User'); // Import model User vừa tạo

// @route POST api/auth/register
// @desc Register user
// @access Public
nap.post('/register', async(req,res) => {
    const {username, password} = req.body ;
  if(!username || !password){
   return res.status(400).json({success: false , message: " thieu thong tin roi em oi "})
  }
})

module.exports = nap;