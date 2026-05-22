import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import prisma from "../prisma/client.js";

export const register = async (req: Request, res: Response) => {
  try {
    const {
      fullname,
      email,
      password,
      school,
      department,
      matricNumber,
    } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        fullname,
        email,
        password: hashedPassword,
        school,
        department,
        matricNumber,
      },
    });

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET as string,
      {
        expiresIn: "7d",
      }
    );

    return res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        school: user.school,
        department: user.department,
        matricNumber: user.matricNumber,
        avatar: user.avatar,
        verified: user.verified,
        trustScore: user.trustScore,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET as string,
      {
        expiresIn: "7d",
      }
    );

    return res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        school: user.school,
        department: user.department,
        matricNumber: user.matricNumber,
        avatar: user.avatar,
        verified: user.verified,
        trustScore: user.trustScore,
        createdAt: user.createdAt,
      },
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getCurrentUser = async (
  req: Request & { userId?: string },
  res: Response
) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.userId!,
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      user: {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        school: user.school,
        department: user.department,
        matricNumber: user.matricNumber,
        avatar: user.avatar,
        verified: user.verified,
        trustScore: user.trustScore,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};