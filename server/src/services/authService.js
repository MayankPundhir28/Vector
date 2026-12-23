import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
const SALT_ROUNDS = 10;

// Case-insensitive, so accounts saved with capital letters still work.
// Not `mode: "insensitive"`, which would treat _ and % in an address as wildcards.
async function findByEmail(email) {
  const rows = await prisma.$queryRaw`SELECT id FROM "User" WHERE lower(email) = ${email} ORDER BY "createdAt" LIMIT 1`;
  return rows[0] ? prisma.user.findUnique({ where: { id: rows[0].id } }) : null;
}

export async function registerUser({ name, email, password }) {
  const existingUser = await findByEmail(email);
  if (existingUser) {
    const error = new Error("Email already in use");
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: { name, email, passwordHash },
  });

  const token = signToken(user.id);
  return { user: sanitizeUser(user), token };
}

export async function loginUser({ email, password }) {
  const user = await findByEmail(email);
  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const token = signToken(user.id);
  return { user: sanitizeUser(user), token };
}

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function sanitizeUser(user) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}
