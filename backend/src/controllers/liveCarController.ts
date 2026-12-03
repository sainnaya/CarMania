
import { Request, Response } from "express";
import { fetchScrappa } from "../services/scrappaService";

// Get all car brands
export const getLiveMakes = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await fetchScrappa("makes");

    res.json(data);
  } catch (error) {
    res.status(502).json({
      success: false,
      message: error instanceof Error ? error.message : "API failed"
    });
  }
};

// Get models of a brand

export const getLiveModels = async (req: Request, res: Response) => {
  try {
    const { brand } = req.query;

    if (!brand) {
      return res.status(400).json({
        message: "Brand is required. Example: ?brand=maruti",
      });
    }

    const data = await fetchScrappa("models", {
  make: String(brand),
});
    res.json(data);
  } catch (error) {
    res.status(502).json({
      success: false,
      message:
        error instanceof Error ? error.message : "API failed",
    });
  }
};

// Get new car model details and variants
export const getLiveCarDetails = async (
  req: Request,
  res: Response
) => {
  try {
    const { brand, model } = req.query;

    if (!brand || !model) {
      return res.status(400).json({
        message: "Brand and model are required"
      });
    }

    const data = await fetchScrappa("new-cars", {
      brand: String(brand),
      model: String(model)
    });

    res.json(data);
  } catch (error) {
    res.status(502).json({
      success: false,
      message: error instanceof Error ? error.message : "API failed"
    });
  }
};
