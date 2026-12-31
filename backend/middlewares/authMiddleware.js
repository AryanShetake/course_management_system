const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { error } = require("../utils/apiResponse");

async function auth(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1];
    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        return res.status(401).json(error("Invalid or missing token"));
    }
    const [rows] = await db.execute(
        "SELECT user_id, role, status FROM users WHERE user_id = ?",
        [payload.userId]
    );
    if (!rows[0] || String(rows[0].status).toLowerCase() !== "active")
        return res.status(401).json(error("Account not available"));
    req.user = rows[0];
    next();
}

const allow = (...roles) => {
    const allowed = roles.map((r) => String(r).toLowerCase());
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json(error("Unauthorized"));
        }
        if (!allowed.includes(String(req.user.role).toLowerCase())) {
            return res.status(403).json(error("Access denied"));

        };
        next();
    };
};
module.exports = { auth, allow };