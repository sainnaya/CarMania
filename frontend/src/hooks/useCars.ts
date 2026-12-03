import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAllLiveCars, getUpcomingCars } from "../data/catalog";
import type { CarFilters, Pagination } from "../types/filter";
import type { Car } from "../types/car";

type UseCarsVariables = { filter?: CarFilters; page?: Pagination };
const selectCars = (cars: Car[], variables: UseCarsVariables) => {
  let filtered = [...cars];
  const filter = variables.filter;
  if (filter?.q?.trim()) {
    const q = filter.q.toLowerCase().trim();
    filtered = filtered.filter((car) => `${car.make.name} ${car.model.name} ${car.variant}`.toLowerCase().includes(q));
  }
  if (filter?.bodyTypes?.length) filtered = filtered.filter((car) => filter.bodyTypes!.some((type) => car.model.bodyType.toLowerCase().includes(type.toLowerCase())));
  if (filter?.fuelType) filtered = filtered.filter((car) => car.fuelType.toLowerCase().includes(filter.fuelType!.toLowerCase()));
  if (filter?.transmission) filtered = filtered.filter((car) => car.transmission.toLowerCase().includes(filter.transmission!.toLowerCase()));
  if (filter?.minPrice !== undefined) filtered = filtered.filter((car) => car.priceRange.min >= filter.minPrice!);
  if (filter?.maxPrice !== undefined) filtered = filtered.filter((car) => car.priceRange.min <= filter.maxPrice!);
  if (filter?.seatingCapacity) filtered = filtered.filter((car) => car.seatingCapacity >= filter.seatingCapacity!);
  const total = filtered.length;
  const limit = variables.page?.limit ?? 12;
  const offset = variables.page?.offset ?? 0;
  return { nodes: filtered.slice(offset, offset + limit), pageInfo: { total, limit, offset } };
};

// One shared live-catalogue query feeds Home, Browse, EV, Compare and Shortlist.
export const useCars = (variables: UseCarsVariables = {}) => useQuery({
  queryKey: ["liveCars"],
  queryFn: getAllLiveCars,
  staleTime: 5 * 60 * 1000,
  gcTime: 15 * 60 * 1000,
  retry: 1,
  placeholderData: keepPreviousData,
  select: (cars) => selectCars(cars, variables)
});
export const useUpcomingCars = () => useQuery({ queryKey: ["upcomingCars"], queryFn: getUpcomingCars, staleTime: 5 * 60 * 1000 });
