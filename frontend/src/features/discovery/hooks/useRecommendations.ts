import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllLiveCars } from "../../../data/catalog";
import type { Recommendation, Car } from "../../../types/car";

export const useRecommendations = (input: Record<string, unknown>) => {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ["recommendations", input],
    queryFn: async (): Promise<Recommendation[]> => {
      const cars = await queryClient.ensureQueryData<Car[]>({ queryKey: ["liveCars"], queryFn: getAllLiveCars });
      const budget = Number(input.budget ?? 20);
      const familySize = Number(input.familySize ?? 4);
      const fuelPreferences = (input.fuelPreferences as string[] | undefined) ?? [];
      const transmission = String(input.transmissionPreference ?? "no_preference").toLowerCase();
      const ranked = cars.map((car) => {
        let score = 0;
        const reasons: string[] = [];
        if (car.priceRange.min <= budget) { score += 35; reasons.push("Within your selected budget"); }
        else if (car.priceRange.min <= budget * 1.15) { score += 15; reasons.push("Close to your selected budget"); }
        if (car.seatingCapacity >= familySize) { score += 20; reasons.push("Suitable seating capacity"); }
        if (!fuelPreferences.length || fuelPreferences.some((fuel) => car.fuelType.toLowerCase().includes(fuel.toLowerCase()))) { score += 25; reasons.push("Matches your fuel preference"); }
        if (transmission === "no_preference" || car.transmission.toLowerCase().includes(transmission)) { score += 15; reasons.push("Matches your transmission preference"); }
        return { car, score, reasons };
      }).sort((a, b) => b.score - a.score).slice(0, 6);
      return ranked.map(({ car, score, reasons }) => ({
        car,
        confidenceScore: Math.min(99, score),
        reasoning: reasons.join(". ") || "A model available in the live catalogue.",
        matchReasons: reasons,
        tradeoffs: car.priceRange.min > budget ? ["This model is above your selected budget."] : [],
        bestFor: [car.model.bodyType, car.fuelType]
      }));
    },
    staleTime: 5 * 60 * 1000
  });
};
