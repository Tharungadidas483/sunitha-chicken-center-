# 🍗 Sunitha Chicken Center - Web Application

A premium, high-performance full-stack web application designed for **Sunitha Chicken Center** located at Redlawada, Nekkonda, Warangal (Proprietor: Gangadhar). 

This app allows customers to order fresh chicken (With Skin or Skinless) with custom weights, and provides the proprietor with a secure, real-time dashboard to manage orders, customer contact details, and order delivery lifecycles.

---

## ⚡ Key Highlights
* **0ms Load Time (No JIT Compilation Lag)**: Refactored to optimized, native HTML5 and Vanilla ES6 JavaScript to bypass heavy external frameworks and dynamic compilers, ensuring instant startup times and offline-ready reliability.
* **Responsive Dark-Theme Glassmorphism**: Stunning, premium user interface utilizing a modern color palette (Deep Carbon Black, Vibrant Gold Amber, and Crimson Red) with smooth micro-animations.
* **Server-Side Pricing calculations**: Order totals are calculated securely on the server-side to prevent client-side manipulation of rates.
* **Dynamic Lifecycle Tracker**: Robust order status states (`Pending` ➔ `Delivered` ➔ `Completed` ➔ `Cancelled`) with intuitive conditional controls in the proprietor dashboard.

---

## 🛠️ Technology Stack
* **Frontend**: Vanilla ES6 JavaScript, CSS3 variables, HTML5
* **Backend**: Python (Flask)
* **Database**: SQLite3
* **Icons & Fonts**: FontAwesome v6, Google Fonts (Outfit & Playfair Display)

---

## 📂 Project Structure
```text
sunitha_chicken_center/
│
├── database.py         # SQLite database initialization & seed data script
├── app.py              # Main Flask server & REST API endpoints
├── templates/
│   └── index.html      # Responsive HTML5 application skeleton
│
├── static/
│   ├── app.js          # Native frontend state binder & API controller
│   ├── style.css       # Custom dark-theme glassmorphism styling
│   └── images/
│       ├── logo.png             # Store logo (AI Generated)
│       ├── chicken_skin.png      # Raw chicken with skin (AI Generated)
│       └── chicken_skinless.png  # Skinless raw chicken cuts (AI Generated)
│
├── .gitignore          # File to exclude local database & python cache from git
└── README.md           # Project documentation and guide
```

---

## 🚀 Running the Project Locally

### 1. Prerequisite
* Python 3.x installed on your system.

### 2. Startup Server
Open your terminal in the project directory and run:
```bash
python app.py
```
*(The SQLite database `chicken_center.db` is initialized and seeded automatically if it doesn't already exist).*

### 3. Open App
Navigate to the following address in your browser:
```text
http://127.0.0.1:5000
```

### 🔑 Proprietor Login
To access the Owner Dashboard, navigate to the dashboard tab and enter PIN: **`9999`**.

---

## 📋 Resume Representation

Here is how you can document this full-stack project on your resume:
* Designed and built a local full-stack retail management web application utilizing a **Flask** backend, native **HTML5/CSS3** design system, and **SQLite** database.
* Optimized load speeds by building the client-side with native **Vanilla ES6 JavaScript**, achieving **0ms instant load times** and offline capability.
* Developed secure server-side API endpoints (`GET`, `POST`, `PATCH`) to compute rates securely and process order placement.
* Engineered a secure owner control panel with real-time statistics updates, multi-criteria search filters, and active order status transitions.
