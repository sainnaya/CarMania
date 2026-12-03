
import mongoose, { Schema, Document } from "mongoose";

export interface ICar extends Document {
  brand: string;
  name: string;
  image: string;
  price: number;
  fuelType: string[];
  transmission: string[];
  mileage: string;
  engine: string;
  seatingCapacity: number;
  description: string;
}

const carSchema = new Schema<ICar>(
  {
    brand: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true },
    fuelType: [{ type: String }],
    transmission: [{ type: String }],
    mileage: { type: String },
    engine: { type: String },
    seatingCapacity: { type: Number },
    description: { type: String }
  },
  { timestamps: true }
);

const Car = mongoose.model<ICar>("Car", carSchema);

export default Car;
