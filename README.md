# Accessible Voice-Enabled Daily Planner

A feature-rich, full-stack daily planner web application designed with a strong focus on accessibility. It features a modern glassmorphism UI, voice-enabled task management, and robust backend services.

## 🚀 Features

### 🎨 Modern & Responsive UI
- **Glassmorphism Aesthetic**: Sleek, semi-transparent design with vibrant, harmonious colors.
- **Dynamic Animations**: Smooth transitions and micro-animations for an interactive feel.
- **Fully Responsive**: Optimized for seamless use on smartphones, tablets, and desktops.

### ♿ Accessibility (A11y) First
- **High Contrast Mode**: Tailored for users with visual impairments.
- **Adjustable Font Sizes**: Integrated "Large Fonts" toggle for better readability.
- **Screen Reader Support**: Semantic HTML with proper ARIA labels.
- **Keyboard Navigation**: Full functionality accessible without a mouse.
- **Voice Dictation**: Add tasks using the Web Speech API (Speech-to-Text).
- **Text-to-Speech**: Listen to your tasks read aloud with customizable controls.

### 🔐 Secure & Organized
- **User Authentication**: Secure JWT-based login and registration with bcrypt hashing.
- **Task Management**: Create, view, filter, and delete tasks with ease.
- **Dashboard Overview**: Personalized dashboard showing recent tasks and stats.

## 🛠️ Tech Stack

- **Frontend**: Vanilla HTML5, CSS3 (Modern variables & Flexbox/Grid), JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ODM)
- **APIs**: Web Speech API for voice features

## 📖 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) installed locally or a MongoDB Atlas URI

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/PuttaAnikha/Accessible-Voice-Enabled-Daily-Planner-Project-Link
   cd Accessible-Voice-Enabled-Daily-Planner-Project-Link
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Setup**:
   Create a `.env` file in the root directory and add:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/daily_planner
   JWT_SECRET=your_super_secret_key
   ```

### Running the App

1. **Start MongoDB** (if local).
2. **Start the server**:
   ```bash
   npm run dev
   ```
   *Alternatively, use `npm start` or `node server.js`*
3. **Access the application**: Open `http://localhost:5000` in your browser.

## 🔗 Project Link
[GitHub Repository](https://github.com/PuttaAnikha/Accessible-Voice-Enabled-Daily-Planner-Project-Link)

## 👤 Author
**Putta Anikha** - [GitHub Profile](https://github.com/PuttaAnikha)

