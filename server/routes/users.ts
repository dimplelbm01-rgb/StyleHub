import { Router } from "express";
import { storage } from "../storage";
import { z } from "zod";

const router = Router();

// Middleware to check if user is authenticated
const isAuthenticated = (req: any, res: any, next: any) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
};

// Middleware to check if user is admin
const isAdmin = (req: any, res: any, next: any) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  res.status(403).json({ message: "Admin access required" });
};

// Get all users (admin only)
router.get("/", isAdmin, async (req, res) => {
  try {
    console.log("Fetching all users for admin...");
    const users = await storage.getUsers();
    console.log(`Retrieved ${users?.length || 0} users from storage`);
    
    if (!users) {
      console.log("No users found, returning empty array");
      return res.json([]);
    }
    
    const validUsers = users.filter(Boolean);
    console.log(`Filtered to ${validUsers.length} valid users`);
    
    // Remove sensitive data before sending
    const safeUsers = validUsers.map(user => {
      if (!user) return null;
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }).filter(Boolean);
    
    console.log(`Sending ${safeUsers.length} safe users to client`);
    res.json(safeUsers);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ 
      message: "Failed to fetch users",
      error: error.message 
    });
  }
});

// Get user by ID (admin only)
router.get("/:id", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    console.log(`Fetching user with ID: ${userId}`);

    const user = await storage.getUser(userId);

    if (!user) {
      console.log(`User not found with ID: ${userId}`);
      return res.status(404).json({ message: "User not found" });
    }

    // Remove password from user data
    const { password, ...userWithoutPassword } = user;
    console.log(`User found: ${user.username}`);

    res.json(userWithoutPassword);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Failed to fetch user details" });
  }
});

// Get user orders (admin only)
router.get("/:id/orders", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await storage.getUser(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const orders = await storage.getOrders(userId);
    res.json(orders || []);
  } catch (error) {
    console.error("Error fetching user orders:", error);
    res.status(500).json({ message: "Failed to fetch user orders" });
  }
});

// Get user wishlist (admin only)
router.get("/:id/wishlist", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await storage.getUser(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const wishlistItems = await storage.getWishlistItems(userId);

    // Get products for wishlist items
    const wishlistWithProducts = await Promise.all(
      wishlistItems.map(async (item) => {
        const product = await storage.getProduct(item.productId);
        return {
          ...item,
          product: product || null
        };
      }),
    );

    res.json(wishlistWithProducts.filter(item => item.product));
  } catch (error) {
    console.error("Error fetching user wishlist:", error);
    res.status(500).json({ message: "Failed to fetch user wishlist" });
  }
});

// Create user (admin only)
router.post("/", isAdmin, async (req, res) => {
  try {
    const userData = req.body;

    // Check if username already exists
    const existingUsername = await storage.getUserByUsername(userData.username);
    if (existingUsername) {
      return res.status(400).json({ message: "Username already exists" });
    }

    // Check if email already exists
    const existingEmail = await storage.getUserByEmail(userData.email);
    if (existingEmail) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // Hash password if provided
    let hashedPassword;
    if (userData.password) {
      const { hashPassword } = await import("../auth");
      hashedPassword = await hashPassword(userData.password);
    }

    // Create user with hashed password
    const user = await storage.createUser({
      ...userData,
      password: hashedPassword,
      role: userData.role || "customer" // Default to customer role
    });

    // Return user without password
    const { password, ...userWithoutPassword } = user;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ message: "Failed to create user" });
  }
});

// Update user (admin only or user updating own profile)
router.put("/:id", isAuthenticated, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = req.user!;

    // Users can only update their own profile, or admins can update anyone
    if (user.id !== userId && user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "You can only update your own profile" });
    }

    const updatedUser = await storage.updateUser(userId, req.body);

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = updatedUser;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Failed to update user" });
  }
});

// Reset user password (admin only)
router.post("/:id/reset-password", isAdmin, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Hash the new password
    const { hashPassword } = await import("../auth");
    const hashedPassword = await hashPassword(newPassword);

    // Update user password
    await storage.updateUser(userId, { password: hashedPassword });

    res.json({ message: "Password reset successfully" });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(500).json({ message: "Failed to reset password" });
  }
});

// Delete user (admin only)
router.delete("/:id", isAdmin, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Prevent admin from deleting themselves
    if (req.user?.id === userId) {
      return res.status(400).json({ message: "Cannot delete your own account" });
    }

    const success = await storage.deleteUser(userId);
    if (success) {
      res.status(204).send();
    } else {
      res.status(500).json({ message: "Failed to delete user" });
    }
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Failed to delete user" });
  }
});

export default router;