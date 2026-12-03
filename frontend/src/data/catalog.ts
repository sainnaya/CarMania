import type { Car, Comparison, Recommendation, Review } from "../types/car";
import type { CarFilters, Pagination } from "../types/filter";

export type CarsResult = { nodes: Car[]; pageInfo: { total: number; limit: number; offset: number } };
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...(init?.headers ?? {}) }
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = body?.message || body?.error || `${response.status} ${response.statusText}`;
    throw new Error(message);
  }
  return body as T;
};

const toQuery = (params: Record<string, string | number | undefined>) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") query.set(key, String(value));
  });
  const value = query.toString();
  return value ? `?${value}` : "";
};

// Scrappa returns prices in rupees. The UI stores prices in lakh to match its filters and labels.
const parseLakh = (value?: string | null): number | undefined => {
  if (!value) return undefined;
  const match = value.match(/[\d.]+/);
  if (!match) return undefined;
  const amount = Number(match[0]);
  if (!Number.isFinite(amount)) return undefined;
  return /crore/i.test(value) ? amount * 100 : /lakh/i.test(value) ? amount : amount / 100000;
};
const toLakh = (rupees?: number | null, formatted?: string | null) => {
  if (typeof rupees === "number" && Number.isFinite(rupees)) return rupees / 100000;
  return parseLakh(formatted) ?? 0;
};
const numericValue = (value?: string | null) => {
  if (!value) return undefined;
  const number = Number(value.replace(/[^\d.]/g, ""));
  return Number.isFinite(number) ? number : undefined;
};

export const getLiveCarsByBrand = async (brand: string): Promise<Car[]> => {
  const response = await request<{
    success?: boolean;
    data?: {
      brand?: string;
      models?: Array<{
        model_id: number | string;
        name: string;
        slug: string;
        price?: { min?: number; max?: number; min_formatted?: string; max_formatted?: string; range?: string };
        engine?: string;
        mileage?: string;
        seating?: string;
        fuel_type?: string;
        transmission?: string;
        body_type?: string;
        image?: string;
        rating?: number;
        review_count?: number;
      }>;
    };
    brand?: string;
    models?: Array<any>;
  }>(`/api/live-cars/models?brand=${encodeURIComponent(brand)}`);

  // Support both the wrapped and direct Scrappa response shapes.
  const payload = response.data ?? response;
  const brandName = payload.brand ?? brand;
  const models = payload.models ?? [];
  return models.map((item) => {
    const fullName = String(item.name ?? "Car");
    const cleanName = fullName.replace(new RegExp(`^${brandName}\\s+`, "i"), "").trim() || fullName;
    const min = toLakh(item.price?.min, item.price?.min_formatted);
    const max = toLakh(item.price?.max, item.price?.max_formatted) || min;
    const mileage = numericValue(item.mileage);
    const isEV = /electric|ev/i.test(item.fuel_type ?? "");
    return {
      id: `${brand.toLowerCase()}-${item.model_id}`,
      make: { id: brand.toLowerCase().replace(/\s+/g, "-"), name: brandName },
      model: { id: String(item.slug ?? item.model_id), name: cleanName, bodyType: item.body_type ?? "Car" },
      variant: "All available variants",
      priceRange: { min, max: Math.max(min, max) },
      fuelType: item.fuel_type ?? "Not specified",
      transmission: item.transmission ?? "Not specified",
      topMileage: mileage,
      seatingCapacity: Number.parseInt(String(item.seating ?? "").replace(/[^\d]/g, ""), 10) || 5,
      images: item.image ? [item.image] : [],
      features: [],
      isNew: true,
      isEV
    } satisfies Car;
  });
};

export const getAllLiveCars = async (): Promise<Car[]> => {
  const brands = [
    "maruti",
    "hyundai",
    "tata",
    "mahindra",
    "kia",
    "toyota",
    "volkswagen",
    "bmw",
    "mercedes-benz"
  ];
  const settled = await Promise.allSettled(brands.map(getLiveCarsByBrand));
  const cars = settled.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  if (!cars.length) {
    const errors = settled.filter((result): result is PromiseRejectedResult => result.status === "rejected");
    throw new Error(errors[0]?.reason instanceof Error ? errors[0].reason.message : "Could not load cars from the live API.");
  }
  return Array.from(new Map(cars.map((car) => [car.id, car])).values());
};

export const listCars = async ({ filter, page }: { filter?: CarFilters; page?: Pagination } = {}): Promise<CarsResult> => {
  let cars = await getAllLiveCars();
  if (filter?.q?.trim()) {
    const q = filter.q.toLowerCase().trim();
    cars = cars.filter((car) => `${car.make.name} ${car.model.name} ${car.variant}`.toLowerCase().includes(q));
  }
  if (filter?.bodyTypes?.length) cars = cars.filter((car) => filter.bodyTypes!.some((type) => car.model.bodyType.toLowerCase().includes(type.toLowerCase())));
  if (filter?.fuelType) cars = cars.filter((car) => car.fuelType.toLowerCase().includes(filter.fuelType!.toLowerCase()));
  if (filter?.transmission) cars = cars.filter((car) => car.transmission.toLowerCase().includes(filter.transmission!.toLowerCase()));
  if (filter?.minPrice !== undefined) cars = cars.filter((car) => car.priceRange.min >= filter.minPrice!);
  if (filter?.maxPrice !== undefined) cars = cars.filter((car) => car.priceRange.min <= filter.maxPrice!);
  if (filter?.seatingCapacity) cars = cars.filter((car) => car.seatingCapacity >= filter.seatingCapacity!);
  const total = cars.length;
  const limit = page?.limit ?? 12;
  const offset = page?.offset ?? 0;
  return { nodes: cars.slice(offset, offset + limit), pageInfo: { total, limit, offset } };
};

export const getCarById = async (id?: string): Promise<Car | null> => {
  if (!id) return null;
  const cars = await getAllLiveCars();
  return cars.find((car) => car.id === id) ?? null;
};

export const getUpcomingCars = async (): Promise<Car[]> => [];
export const getSimilarCars = async (id?: string, limit = 4): Promise<Car[]> => {
  if (!id) return [];
  const cars = await getAllLiveCars();
  const current = cars.find((car) => car.id === id);
  return cars.filter((car) => car.id !== id && (car.model.bodyType === current?.model.bodyType || car.make.id === current?.make.id)).slice(0, limit);
};
export const getReviews = async (_variantId?: string): Promise<Review[]> => [];
export const calculateOnRoadPrice = async (_variantId?: string): Promise<number> => 0;

export const compareCarsFromCars = (allCars: Car[], ids: string[]): Comparison => {
  const cars = allCars.filter((car) => ids.includes(car.id));
  const rows = [
    { key: "price", label: "Starting price", values: cars.map((car) => `${car.id}:Rs ${car.priceRange.min.toFixed(2)} L`) },
    { key: "fuel", label: "Fuel type", values: cars.map((car) => `${car.id}:${car.fuelType}`) },
    { key: "transmission", label: "Transmission", values: cars.map((car) => `${car.id}:${car.transmission}`) },
    { key: "body", label: "Body type", values: cars.map((car) => `${car.id}:${car.model.bodyType}`) },
    { key: "mileage", label: "Mileage", values: cars.map((car) => `${car.id}:${car.topMileage ? `${car.topMileage} kmpl` : "Not available"}`) },
    { key: "seats", label: "Seating", values: cars.map((car) => `${car.id}:${car.seatingCapacity} seats`) }
  ];
  return { cars, winnerPerRow: rows.map((row) => ({ ...row, winnerVariantId: row.key === "price" ? cars.reduce<Car | undefined>((best, car) => !best || car.priceRange.min < best.priceRange.min ? car : best, undefined)?.id : null })), verdict: "Compare the price, fuel type, space and features against your daily driving needs before choosing.", buyerTypeMatch: ["Live model data", "Compare specifications"] };
};
export const compareCars = async (ids: string[]): Promise<Comparison> => compareCarsFromCars(await getAllLiveCars(), ids);
export const recommendCars = async (_input: Record<string, unknown>): Promise<Recommendation[]> => [];
