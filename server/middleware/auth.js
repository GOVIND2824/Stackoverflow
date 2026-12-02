import jwt from "jsonwebtoken";

export default function auth(req, res, next) {
  const token = /^Bearer (\S+)$/i.exec(req.get("authorization") || "")?.[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (typeof payload.id !== "string" || !/^[0-9a-f]{24}$/i.test(payload.id)) throw new Error("Invalid user ID");
    req.userId = payload.id;
  } catch {
    return res.status(401).json({ message: "Please log in again." });
  }
  next();
}
