import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import prisma from '../config/db';

// Helper to create Token
const generateToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || '', { expiresIn: '30d' });
};

// Helper transporter
const getTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Helper to send verification email
const sendVerificationEmail = async (fullName: string, email: string, token: string) => {
  const transporter = getTransporter();
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`;
  
  const mailOptions = {
    from: `"BugFlow Security" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Verify your BugFlow Account',
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; padding: 20px; border-radius: 10px;">
        <h2 style="color: #1e293b;">Welcome to BugFlow, ${fullName}!</h2>
        <p style="color: #64748b;">You're almost there. Please click the button below to verify your email address and activate your account.</p>
        <a href="${verificationUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 8px; font-weight: 600; margin-top: 20px;">Verify Email Address</a>
        <p style="margin-top: 30px; font-size: 12px; color: #94a3b8;">If you did not create an account, please ignore this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

// @desc    Register user & Send Verification Email
// @route   POST /api/users/register
export const registerUser = async (req: Request, res: Response) => {
  try {
    const { fullName, email, password } = req.body;

    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Generate verification token
    const verificationToken = crypto.randomBytes(20).toString('hex');
    const verificationTokenExpire = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create user
    await prisma.user.create({
      data: {
        fullName,
        email,
        password: passwordHash,
        verificationToken,
        verificationTokenExpire,
      },
    });

    // Send email
    await sendVerificationEmail(fullName, email, verificationToken);

    res.status(201).json({
      message: 'Registration successful! Please check your email to verify your account.',
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token (Login)
// @route   POST /api/users/login
export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (user && (await bcrypt.compare(password, user.password))) {
      // CHECK VERIFICATION STATUS
      if (!user.isVerified) {
        // Generate a fresh token
        const verificationToken = crypto.randomBytes(20).toString('hex');
        const verificationTokenExpire = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await prisma.user.update({
          where: { id: user.id },
          data: {
            verificationToken,
            verificationTokenExpire,
          },
        });

        // Send Email
        const transporter = getTransporter();
        const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;

        await transporter.sendMail({
          from: `"BugFlow Security" <${process.env.EMAIL_USER}>`,
          to: user.email,
          subject: 'Action Required: Verify your Account',
          html: `<p>It looks like you tried to log in, but your email isn't verified yet.</p>
                 <a href="${verificationUrl}">Click here to verify your account now.</a>`,
        });

        return res.status(403).json({
          message: 'Account not verified. A new verification link has been sent to your email.',
        });
      }

      res.json({
        _id: user.id,
        fullName: user.fullName,
        email: user.email,
        token: generateToken(user.id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify email token
// @route   GET /api/users/verify/:token
export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    console.log("Token received from frontend:", token);

    const user = await prisma.user.findFirst({
      where: {
        verificationToken: token,
        verificationTokenExpire: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      console.log("No user found or token expired for this token.");
      return res.status(400).json({ message: 'Invalid or expired verification link.' });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationToken: null,
        verificationTokenExpire: null,
      },
    });

    res.status(200).json({
      message: 'Email verified successfully!',
      token: generateToken(user.id),
    });
  } catch (error: any) {
    console.error("Verification Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/users
export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
      },
    });
    // Map 'id' to '_id' for frontend compatibility
    const mappedUsers = users.map(user => ({
      _id: user.id,
      fullName: user.fullName,
      email: user.email,
    }));
    res.status(200).json(mappedUsers);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
