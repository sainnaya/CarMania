
import { Request, Response } from "express";
import Car from "../models/car";

export const getCars = async (req: Request, res: Response) => {
  try {
    const cars = await Car.find();

    res.status(200).json({
      success: true,
      count: cars.length,
      data: cars
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch cars"
    });
  }
};

export const getCarById = async (req: Request, res: Response) => {
  try {
    const car = await Car.findById(req.params.id);

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found"
      });
    }

    res.status(200).json({
      success: true,
      data: car
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Invalid car ID"
    });
  }
};

export const createCar = async (req: Request, res: Response) => {
  try {
    const car = await Car.create(req.body);

    res.status(201).json({
      success: true,
      data: car
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to create car"
    });
  }
};
