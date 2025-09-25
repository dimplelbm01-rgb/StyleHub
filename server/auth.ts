import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { User as SelectUser, insertUserSchema } from "@shared/schema";
import { z } from "zod";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function comparePasswords(supplied: string, stored: string) {
  try {
    return await bcrypt.compare(supplied, stored);
  } catch (error) {
    console.error("Password comparison error:", error);
    return false;
  }
}

export function validatePassword(password: string): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!password) {
    errors.push("Password is required");
    return { isValid: false, errors };
  }
  
  if (password.length < 6) {
    errors.push("Password must be at least 6 characters long");
  }
  
  if (password.length > 128) {
    errors.push("Password must be less than 128 characters long");
  }
  
  if (!/(?=.*[a-z])/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }
  
  if (!/(?=.*[A-Z])/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }
  
  if (!/(?=.*\d)/.test(password)) {
    errors.push("Password must contain at least one number");
  }
  
  if (!/(?=.*[@$!%*?&])/.test(password)) {
    errors.push("Password must contain at least one special character (@$!%*?&)");
  }
  
  return { isValid: errors.length === 0, errors };
}

export async function setupAuth(app: Express) {
  const isProduction = process.env.NODE_ENV === "production";
  
  console.log("Auth Setup - Environment:", process.env.NODE_ENV);
  
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "style-hub-secret-key",
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      secure: false, // Always false - let reverse proxy handle HTTPS
      sameSite: "lax",
      httpOnly: true,
      path: "/",
    }
  };

  console.log("Session cookie settings:", sessionSettings.cookie);

  // Trust first proxy in production environments
  if (isProduction) {
    app.set("trust proxy", 1);
  }
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        // Check if input is an email or username
        const isEmail = username.includes('@');
        
        let user;
        if (isEmail) {
          user = await storage.getUserByEmail(username);
        } else {
          user = await storage.getUserByUsername(username);
        }
        
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false);
        } else {
          return done(null, user);
        }
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      if (!user) {
        console.warn('User not found during deserialization:', id);
        return done(null, false);
      }
      console.log('User deserialized successfully:', user.username);
      done(null, user);
    } catch (error) {
      console.warn('Failed to deserialize user, clearing session:', error.message);
      done(null, false);
    }
  });

  // Auth routes
  const registerSchema = insertUserSchema.extend({
    confirmPassword: z.string(),
  }).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
  
  app.post("/api/register", async (req, res, next) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      
      // Remove confirmPassword from data to save
      const { confirmPassword, ...userData } = validatedData;
      
      // Check if username or email already exists
      const existingUsername = await storage.getUserByUsername(userData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      // Hash password
      const hashedPassword = await hashPassword(userData.password);
      
      // Create user
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Log user in
      req.login(user, (err) => {
        if (err) return next(err);
        // Return user without password
        const { password, ...userWithoutPassword } = user;
        res.status(201).json(userWithoutPassword);
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      next(error);
    }
  });

  app.post("/api/login", (req, res, next) => {
    passport.authenticate("local", (err, user, info) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: "Invalid credentials" });
      
      req.login(user, (err) => {
        if (err) return next(err);
        // Return user without password
        const { password, ...userWithoutPassword } = user;
        return res.status(200).json(userWithoutPassword);
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    // Return user without password
    const { password, ...userWithoutPassword } = req.user;
    res.json(userWithoutPassword);
  });

 

app.patch("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params;       // URL se id lo
    const data = req.body;           // request body (updated fields)

    const updatedUser = await storage.updateUser(id, data);

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error: any) {
    console.error("Error in PATCH /api/users/:id:", error);
    res.status(500).json({ error: "Failed to update user" });
  }
});

  // Import email functions
  const emailModule = await import('./email');
  const { sendEmail, generateOTP, generatePasswordResetEmail } = emailModule;

  // In-memory storage for OTPs (in production, use Redis or database)
  const otpStorage = new Map<string, { otp: string; email: string; expires: number }>();

  // Send reset password OTP
  const forgotPasswordSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
  });

  app.post("/api/forgot-password", async (req, res) => {
    try {
      const { email } = forgotPasswordSchema.parse(req.body);
      
      // Find user by email
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ message: "User not found with this email address" });
      }
      
      // Generate OTP
      const otp = generateOTP();
      const expires = Date.now() + 10 * 60 * 1000; // 10 minutes
      
      // Store OTP
      otpStorage.set(email, { otp, email, expires });
      
      // Send email
      const emailParams = generatePasswordResetEmail(email, otp);
      const emailSent = await sendEmail(emailParams);
      
      if (!emailSent) {
        return res.status(500).json({ message: "Failed to send reset email" });
      }
      
      res.json({ message: "Reset code sent to your email" });
    } catch (error) {
      console.error("Forgot password error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to send reset email" });
    }
  });

  // Verify OTP endpoint
  const verifyOTPSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
    otp: z.string().min(6, "Please enter the 6-digit code"),
  });

  app.post("/api/verify-otp", async (req, res) => {
    try {
      const { email, otp } = verifyOTPSchema.parse(req.body);
      
      // Check OTP
      const storedOTP = otpStorage.get(email);
      if (!storedOTP) {
        return res.status(400).json({ message: "No reset request found for this email" });
      }
      
      if (storedOTP.otp !== otp) {
        return res.status(400).json({ message: "Invalid verification code" });
      }
      
      if (Date.now() > storedOTP.expires) {
        otpStorage.delete(email);
        return res.status(400).json({ message: "Verification code has expired" });
      }
      
      res.json({ message: "Code verified successfully" });
    } catch (error) {
      console.error("OTP verification error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to verify code" });
    }
  });

  // Verify OTP and reset password
  const resetPasswordSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
    otp: z.string().min(6, "Please enter a valid 6-digit code"),
    newPassword: z.string().min(6, "Password must be at least 6 characters"),
  });

  app.post("/api/reset-password", async (req, res) => {
    try {
      const { email, otp, newPassword } = resetPasswordSchema.parse(req.body);
      
      // Check OTP
      const storedOTP = otpStorage.get(email);
      if (!storedOTP) {
        return res.status(400).json({ message: "No reset request found for this email" });
      }
      
      if (storedOTP.otp !== otp) {
        return res.status(400).json({ message: "Invalid verification code" });
      }
      
      if (Date.now() > storedOTP.expires) {
        otpStorage.delete(email);
        return res.status(400).json({ message: "Verification code has expired" });
      }
      
      // Find user by email
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Hash the new password
      const hashedPassword = await hashPassword(newPassword);
      
      // Update user password
      await storage.updateUser(user.id, { password: hashedPassword });
      
      // Clean up OTP
      otpStorage.delete(email);
      
      res.json({ message: "Password updated successfully" });
    } catch (error) {
      console.error("Password reset error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to reset password" });
    }
  });
}
