require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Product = require("./models/Product");

const products = [
  {
    name: "Wireless Headphones",
    description: "Bluetooth headphones with comfortable ear cushions and clear audio.",
    price: 1999,
    category: "Electronics",
    stock: 25,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80"
  },
  {
    name: "Smart Watch",
    description: "Fitness-focused smartwatch with notifications and activity tracking.",
    price: 2499,
    category: "Electronics",
    stock: 20,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80"
  },
  {
    name: "Running Shoes",
    description: "Lightweight running shoes designed for everyday comfort.",
    price: 1799,
    category: "Fashion",
    stock: 30,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80"
  },
  {
    name: "Backpack",
    description: "Durable backpack suitable for college, office and travel.",
    price: 999,
    category: "Accessories",
    stock: 40,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80"
  },
  {
    name: "Coffee Mug",
    description: "Minimal ceramic coffee mug for home and office use.",
    price: 399,
    category: "Home",
    stock: 50,
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=80"
  },
  {
    name: "Mechanical Keyboard",
    description: "Compact mechanical keyboard with tactile keys.",
    price: 2999,
    category: "Electronics",
    stock: 15,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=700&q=80"
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Product.deleteMany({});
    await User.deleteMany({});

    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    await User.create({
      name: "Admin",
      email: "admin@shopease.com",
      password: hashedPassword,
      role: "admin"
    });

    await Product.insertMany(products);

    console.log("Database seeded successfully.");
    console.log("Admin email: admin@shopease.com");
    console.log("Admin password: Admin@123");

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

seed();