import { registerUser, loginUser } from "../services/authService.js";
import prisma from "../config/prisma.js";
import { httpError } from "../utils/validate.js";

const normaliseEmail = (value) => (typeof value === "string" ? value.trim().toLowerCase() : "");

export async function register(req, res, next) {
  try {
    const { name, password } = req.body ?? {};
    const email = normaliseEmail(req.body?.email);
    if (!email || !password) {
      const error = new Error("Email and password are required");
      error.statusCode = 400;
      throw error;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError("Enter a valid email", 400);
    if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
      throw httpError("Password must be 8 to 72 characters", 400);
    }
    if (name !== undefined && typeof name !== "string") throw httpError("name must be text", 400);

    const { user, token } = await registerUser({ name, email, password });
    res.status(201).json({ user, token });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { password } = req.body ?? {};
    const email = normaliseEmail(req.body?.email);
    if (!email || typeof password !== "string" || !password) {
      throw httpError("Email and password are required", 400);
    }

    const { user, token } = await loginUser({ email, password });
    res.status(200).json({ user, token });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}
