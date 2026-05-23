import bcrypt from "bcrypt"
import User from "../models/User.js";
import jwt from "jsonwebtoken"
import Session from "../models/Session.js";
import crypto from "crypto";

export const signUp = async (req, res) => {
  try {
    const { username, password, email, firstName, lastName } = req.body;
    if (!username || !password || !email || !firstName || !lastName) {
      return res.status(400).json({
        message: "Không the thiếu username, password, email, firstName, lastName"
      })
    }
    // kiem tra user ton tai chua
    const duplicate = await User.findOne({ username });
    if (duplicate) {
      return res.status(409).json({ message: "username đẫ tồn tại" })
    }
    // ma hoa mat khau
    const hashedPassword = await bcrypt.hash(password, 10);
    // tao user moi 
    await User.create({
      username,
      hashedPassword,
      email,
      displayName: `${lastName} ${firstName}`
    })
    return res.sendStatus(204);

  } catch (error) {
    console.error("Loi khi goi SinUp", error);
    return res.status(500).json({ message: "Loi he thong " })
  }
}
const Access_Token_TTL = "30m";
const Refresh_Token_TTL = 14 * 24 * 60 * 60 * 1000;
export const signIn = async (req, res) => {
  try {
    // lay input
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Thieu username hoac password" });
    }

    // lay hashpassword trong db de so sanh voi password Input
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: "username hoac password khong chinh xac" });
    }

    const passwordConnect = await bcrypt.compare(password, user.hashedPassword);
    if (!passwordConnect) {
      return res.status(401).json({
        message: "username hoac password khong chinh xac"
      });
    }

    // neuu khop , tao access Token voi JWT
    const accessToken = jwt.sign({ userId: user._id }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: Access_Token_TTL })

    //tao refreshToken
    const refreshToken = crypto.randomBytes(64).toString("hex");

    // tao session moi de luu refreshToken
    await Session.create({
      userId: user._id,
      refreshToken,
      expiresAt: new Date(Date.now() + Refresh_Token_TTL)
    })
    // tre refresh token ve trong cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: Refresh_Token_TTL,
    })
    // tra access token ve trong res
    return res.status(200).json({
      message: `User ${user.username} da logged in`,
      accessToken
    });
  } catch (error) {
    console.error("Loi khi goi SinUp", error);
    return res.status(500).json({ message: "Loi he thong " })
  }
}
export const signOut = async (req, res) => {
  try {
    // lấy refresh token từ cookie
    const token = req.cookies?.refreshToken;

    if (token) {
      // xoá refresh token trong Session
      await Session.deleteOne({ refreshToken: token });

      // xoá cookie
      res.clearCookie("refreshToken");
    }

    return res.sendStatus(204);
  } catch (error) {
    console.error("Lỗi khi gọi signOut", error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const refreshToken = async (req, res) => {
  try {
    // lấy refresh token từ cookie
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ message: "Token không tồn tại." });
    }

    // so với refresh token trong db
    const session = await Session.findOne({ refreshToken: token });

    if (!session) {
      return res.status(403).json({ message: "Token không hợp lệ hoặc đã hết hạn" });
    }

    // kiểm tra hết hạn chưa
    if (session.expiresAt < new Date()) {
      return res.status(403).json({ message: "Token đã hết hạn." });
    }

    // tạo access token mới
    const accessToken = jwt.sign(
      {
        userId: session.userId,
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: Access_Token_TTL }
    );

    // return
    return res.status(200).json({ accessToken });
  } catch (error) {
    console.error("Lỗi khi gọi refreshToken", error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }
};