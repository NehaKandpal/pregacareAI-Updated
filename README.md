# Smart Pregnancy Monitoring Web Application

A complete full-stack web application for pregnant women to monitor their health, manage medical records, receive personalized risk recommendations, and maintain a daily log of their vitals.

## Project Overview
This project provides a clean, modern, responsive platform tailored for pregnancy health tracking. It adheres strictly to the constraints provided, omitting unrelated features (like marketplaces or appointments) and focusing purely on the health metrics and an AI placeholder risk assessment.

### Features
- **User Authentication:** Secure JWT-based registration and login.
- **Dashboard:** At-a-glance summary of vitals, next reminder, and current risk level.
- **Profile Management:** Basic details, medical history, and emergency contacts.
- **Health Data Tracking:** Log daily BP, weight, sugar, symptoms, diet, and fetal movement.
- **Report Uploads:** Secure storage of PDFs/images using Multer.
- **Risk Analysis:** A placeholder AI service evaluates the latest vitals and outputs Low, Medium, or High risk with personalized recommendations.
- **Reminders:** Scheduled checkups and medication alerts.
- **Insights:** Graphical visualization of health trends over time using Recharts.
- **Emergency SOS:** Quick access to emergency contacts and basic instructions.
- **Educational Content:** Basic trimester information and general care tips.

## Tech Stack
- **Frontend:** React, Vite, React Router, Tailwind CSS, Recharts, Axios
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT, bcryptjs, Multer

## Project Structure
```
PregaCareAI/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── index.html
└── README.md
```

## How the Risk Module Placeholder Works
In `backend/services/riskAnalyzer.js`, there is a function `analyzeRisk()`. Right now, it takes the `HealthEntry` data and runs basic logic:
- High/low BP adds to the risk score.
- High/low blood sugar adds to the risk score.
- Severe symptoms (e.g., Bleeding, Severe Abdominal Pain) trigger a high-risk flag.
- Decreased fetal movement adds to the risk score.

This outputs `Low Risk`, `Medium Risk`, or `High Risk`. Since it is structured as a service, a real trained ML model (via a Python API call or a Node.js TensorFlow integration) can seamlessly replace this function in the future without altering the frontend.

## How Report Uploads Work
Using `multer` in `backend/middlewares/uploadMiddleware.js`, files (PDFs/images) are intercepted from the request, renamed with the User's ID and a timestamp, and stored in the `backend/uploads/` directory. The file path and metadata (like original name and type) are stored securely in the MongoDB `Report` collection.

---

## Installation & Setup Instructions

> **IMPORTANT:** You must execute these commands in your own terminal to start the application.

### Prerequisites
- Node.js installed (v16+)
- MongoDB running locally on `mongodb://localhost:27017`

### 1. Setup Backend
Open a terminal and run the following commands:
```bash
cd c:\Users\nehan\PregaCareAI\backend
npm install
copy .env.example .env
npm run dev
```
*The backend should now be running on port 5000.*

### 2. Setup Frontend
Open a second terminal window and run the following commands:
```bash
cd c:\Users\nehan\PregaCareAI\frontend
npm install
npm run dev
```
*The frontend should now be running on Vite's default port (usually http://localhost:5173).*

### 3. Usage
1. Open the frontend URL in your browser.
2. Click **Sign Up** to create an account.
3. Once logged in, navigate to **Profile** to set up your basic details.
4. Go to **Health Entry** to log some vitals.
5. Watch the **Risk Analysis** update based on the vitals you enter.
6. Check **Insights** to view the charts.
