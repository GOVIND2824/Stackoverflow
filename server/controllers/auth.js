import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/auth.js";

function sendSession(res, user) {
  const { _id, name, email, about, tags, joinedOn } = user;
  const token = jwt.sign({ id: _id.toString() }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "1h",
  });
  return res.json({ result: { _id, name, email, about, tags, joinedOn }, token });
}

export async function signup(req, res) {
  const { name, email, password } = req.body;
  if (typeof name !== "string" || !name.trim() || typeof email !== "string" ||
      !/^\S+@\S+\.\S+$/.test(email.trim()) || typeof password !== "string" ||
      password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return res.status(400).json({ message: "Enter a name, a valid email, and a password with at least eight characters, a letter and a number." });
  }
  try {
    const address = email.trim();
    if (await User.exists({ email: address })) {
      return res.status(409).json({ message: "An account already uses this email." });
    }
    const user = await User.create({ name: name.trim(), email: address, password: await bcrypt.hash(password, 12) });
    return sendSession(res, user);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account already uses this email." });
    return res.status(500).json({ message: "Could not create your account. Please try again." });
  }
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(400).json({ message: "Enter your email and password." });
  }
  try {
    const user = await User.findOne({ email: email.trim() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "The email or password is incorrect." });
    }
    return sendSession(res, user);
  } catch {
    return res.status(500).json({ message: "Could not sign you in. Please try again." });
  }
}
