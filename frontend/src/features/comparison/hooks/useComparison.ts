import { useQuery, useQueryClient } from "@tanstack/react-query";
import { compareCarsFromCars, getAllLiveCars } from "../../../data/catalog";
import type { Car } from "../../../types/car";
import { useComparisonStore } from "../store";
export const useComparison = () => {
  const ids = useComparisonStore((state) => state.selectedIds);
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ["comparison", ids],
    enabled: ids.length >= 2,
    queryFn: async () => {
      const cars = await queryClient.ensureQueryData<Car[]>({ queryKey: ["liveCars"], queryFn: getAllLiveCars });
      return compareCarsFromCars(cars, ids);
    },
    staleTime: 5 * 60 * 1000
  });
};
