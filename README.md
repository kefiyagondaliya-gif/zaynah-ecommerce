# Zaynah E-commerce 🛒

## 🚀 Overview
Zaynah is a full-stack MERN e-commerce web application built to simulate a real-world online shopping platform.  
It allows users to browse products, manage cart and wishlist, and securely access protected features using authentication.  
An admin panel is included for managing products and users.

---

## 🛠 Tech Stack

### Frontend
- React.js
- Axios
- React Router
- Context API

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt.js

---

## ✨ Key Features

### 👤 User Features
- User Registration & Login
- JWT-based Authentication
- Add to Cart
- Add to Wishlist
- Protected Routes
- Responsive UI

### 🛠 Admin Features
- Add / Edit / Delete Products
- Manage Product Listings
- Secure Admin Access

---

## ⚙ Installation & Setup

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/kefiyagondaliya-gif/zaynah-ecommerce.git
2️⃣ Install Backend Dependencies
cd server
npm install
3️⃣ Install Frontend Dependencies
cd client
npm install
4️⃣ Setup Environment Variables

Create a .env file inside the server folder:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
5️⃣ Run Backend Server
npm run server
6️⃣ Run Frontend
npm start

Application runs at:

http://localhost:3000
📂 Project Structure
zaynah-ecommerce/
│
├── client/        → React Frontend
├── server/        → Express Backend
│   ├── models/    → Mongoose Schemas
│   ├── routes/    → API Routes
│   ├── controllers/
│   └── middleware/
│
└── README.md
🔐 Authentication Flow

User logs in

Server validates credentials

JWT token is generated

Token is stored on client

Protected routes verify token

🎯 Future Improvements

Payment Gateway Integration (Stripe/Razorpay)

Order History & Invoice System

Role-based Authorization

Performance Optimization

Deployment (AWS / Vercel / Render)

📌 Author

Kefiya Gondaliya
MERN Stack Developer
LinkedIn: https://www.linkedin.com/in/kefiya-gondaliya-40a744369
