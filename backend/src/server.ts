
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/database";
import carRoutes from "./routes/carRoutes";
import liveCarRoutes from "./routes/liveCarRoutes";


dotenv.config();

const app = express();
app.use("/api/live-cars", liveCarRoutes);

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "CarMania API is running 🚗" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "success" });
});

const PORT = process.env.PORT || 8000;
app.use("/api/cars", carRoutes);
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();
