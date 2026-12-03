# 🚗 CarMania – Explore Cars. Compare Features. Find Your Drive.

**CarMania** is a modern car discovery platform designed to help users explore cars, view specifications, compare models, and discover vehicles that match their preferences.

The platform provides car information such as pricing, mileage, engine specifications, fuel type, transmission, ratings, and other important details through live car data integration.

## ✨ Features

- **Live Car Listings:** Explore car brands and models using Scrappa API integration.
- **Browse Cars:** Search and explore cars with filtering and sorting options.
- **Car Details:** View detailed specifications, features, pricing, and other information.
- **Compare Cars:** Compare multiple vehicles to understand their differences.
- **Smart Car Discovery:** Explore cars based on your preferences.
- **Shortlist:** Keep track of your preferred cars.
- **Electric Vehicles:** Explore electric car options.
- **Used Cars:** Dedicated section for discovering used vehicles.
- **Responsive Design:** User-friendly interface across different screen sizes.
- **User Authentication:** Login functionality.

## 🛠️ Tech Stack

### Frontend
- React.js
- TypeScript
- Vite
- Tailwind CSS
- React Query
- Lucide React

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Scrappa API

### Tools
- Git & GitHub
- VS Code
- Postman
- npm

## 📁 Project Structure

```text
CarMania/
│
├── backend/
│   └── src/
│       ├── server.ts
│       ├── routes/
│       ├── controllers/
│       ├── services/
│       └── models/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── data/
│   │   └── types/
│   └── package.json
│
├── .gitignore
├── .env.example
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/sainnaya/CarMania.git
```

```bash
cd CarMania
```

### 2. Install backend dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the backend/root directory according to your project's `.env.example`.

Add your required configuration, including:
- MongoDB connection string
- Scrappa API credentials
- Server port

Never upload your actual `.env` file to GitHub.

### 4. Start the backend

From the project root, run:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:8000
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## 🔗 API Integration

CarMania uses the Scrappa API to retrieve live car brand and model information.

Example backend endpoint:

```http
GET /api/live-cars/models?brand=volkswagen
```

The API provides car information that is processed by the backend and displayed on the frontend.

## 🎯 Project Objective

The main objective of CarMania is to create a convenient and informative platform where users can discover different cars, explore their specifications, compare models, and make better-informed car decisions.

## 🚀 Future Improvements

- Advanced car recommendation system.
- Location-based dealership discovery.
- More detailed car comparison.
- User reviews and ratings.
- Advanced search and filtering.
- Improved authentication and user profiles.

## 👨‍💻 Developer

**Naya Sain**

- GitHub: [@sainnaya](https://github.com/sainnaya)
- LinkedIn: [Naya Sain](https://www.linkedin.com/in/naya-sain-361408322/)

---

⭐ If you find CarMania interesting, consider giving the repository a star!

**CarMania – Your Next Drive Starts Here.**