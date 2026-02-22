# SpeakBuddy: AI Corporate Interview Coach

SpeakBuddy is a full-stack, AI-powered web application designed to help professionals improve their corporate English communication skills. It offers tailored mock interviews and scenario-based practice sessions with instant, actionable feedback on fluency, clarity, confidence, and grammar.

## 🌟 Features

* **Mock Interviews:** Practice full conversational interviews tailored to HR, Managerial, or Technical rounds.
* **Scenario Practice:** Master specific workplace situations like self-introductions, project updates, and client communications.
* **Real-time Voice Input:** Utilizes the browser's native Web Speech API to capture live voice responses and transcribe them instantly.
* **Intelligent AI Feedback:** Powered by Groq's APIs (LLaMA-3.3 model) to provide instant scoring and professional, polite corrections for grammar mistakes.
* **Progress Tracking:** Secure user authentication (JWT) and a dashboard to track performance analytics over time.

## 🛠️ Tech Stack

### Frontend
* **Framework:** Angular 17+ (Standalone Components)
* **Styling:** Tailwind CSS (v3)
* **APIs:** Web Speech API (for speech-to-text functionality)

### Backend
* **Runtime:** Node.js
* **Framework:** Express.js
* **Database:** MongoDB with Mongoose (ODM)
* **AI Integration:** Groq API (`llama-3.3-70b-versatile`) for ultra-low latency inference
* **Authentication:** JSON Web Tokens (JWT) & bcryptjs

## 🚀 Getting Started

### Prerequisites
* Node.js (v18 or higher recommended)
* Angular CLI (`npm install -g @angular/cli`)
* MongoDB (running locally or a MongoDB Atlas URI)
* A [Groq Console](https://console.groq.com/) API Key for AI features.

### 1. Clone the repository
```bash
git clone https://github.com/AdityaRanjan-012/speak-buddy.git
cd speak-buddy
```

### 2. Setup the Backend
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory based on the provided `.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/speakbuddy
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
GROK_API_KEY=your_groq_api_key_here
CLIENT_URL=http://localhost:4200
NODE_ENV=development
```

Start the backend development server:
```bash
npm run dev
```

### 3. Setup the Frontend
Open a new terminal window:
```bash
cd frontend
npm install
```

Start the Angular development server:
```bash
ng serve
```

### 4. Access the Application
Open your browser and navigate to `http://localhost:4200`. Use a modern browser (like Google Chrome) for full Web Speech API support.

## 📂 Project Structure

* **`/backend`**: Contains the Express.js server, MongoDB models, API routes (Auth, Interview, Practice), middlewares, and the AI integration service.
* **`/frontend`**: Contains the Angular application, services for interacting with the backend API, route guards, and UI components configured with Tailwind CSS.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome!

## 📝 License
This project is open-source and available under the MIT License.
