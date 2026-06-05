const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");

const createToken = (user) => jwt.sign(
  {
    user_id: user.user_id,
    name: user.name,
    email: user.email,
    role: user.role
  },
  process.env.JWT_SECRET || "change-this-secret",
  { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
);

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const [existingUsers] = await pool.query("SELECT COUNT(*) AS count FROM users");
    const isBootstrapUser = existingUsers[0].count === 0;

    if (isBootstrapUser && role !== "Admin") {
      return res.status(400).json({ message: "The first user must be an Admin" });
    }

    if (!isBootstrapUser && (!req.user || req.user.role !== "Admin")) {
      return res.status(403).json({ message: "Only admins can create additional users" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      [name, email, passwordHash, role]
    );

    return res.status(201).json({ message: "User created successfully" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      error.statusCode = 409;
      error.message = "A user with this email already exists";
    }
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const [users] = await pool.query(
      "SELECT user_id, name, email, password_hash, role FROM users WHERE email = ?",
      [email]
    );

    const user = users[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const safeUser = {
      user_id: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    return res.json({ token: createToken(safeUser), user: safeUser });
  } catch (error) {
    return next(error);
  }
};

module.exports = { register, login };
