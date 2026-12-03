import { useMemo, useState } from "react";
import { SlidersHorizontal, Search, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { CarCard } from "../../components/CarCard";
import { ComparisonBar } from "../../components/ComparisonBar";
import { CardSkeleton } from "../../components/Skeleton";
import { useCars } from "../../hooks/useCars";
import { useDebounce } from "../../hooks/useDebounce";
import { usePagination } from "../../hooks/usePagination";
import { useComparisonBar } from "../../features/comparison/hooks/useComparisonBar";
import { useFilters } from "../../features/filters/hooks/useFilters";
import { useFilterUiStore } from "../../features/filters/store";
import { FilterChips } from "../../features/filters/components/FilterChips";
import { FilterSheet } from "../../features/filters/components/FilterSheet";
import { FilterSidebar } from "../../features/filters/components/FilterSidebar";
import { useShortlist } from "../../features/shortlist/hooks/useShortlist";
import type { Car } from "../../types/car";

const BrowsePage = () => {
  const navigate = useNavigate();
  const { filters, setFilter } = useFilters();
  const { page, setPage, pageSize, offset } = usePagination(1, 12);
  const [sort, setSort] = useState("relevance");
  const mobileOpen = useFilterUiStore((state) => state.mobileOpen);
  const setMobileOpen = useFilterUiStore((state) => state.setMobileOpen);
  const debouncedQuery = useDebounce(filters.q, 300);
  const variables = useMemo(() => ({ filter: { ...filters, q: debouncedQuery }, page: { limit: pageSize, offset } }), [filters, debouncedQuery, pageSize, offset]);
  const carsQuery = useCars(variables);
  const shortlist = useShortlist();
  const shortlisted = new Set(shortlist.shortlist.map((item) => item.variantId));
  const comparison = useComparisonBar();
  const cars = useMemo(() => {
    const list = [...(carsQuery.data?.nodes ?? [])];
    if (sort === "price-low") list.sort((a, b) => a.priceRange.min - b.priceRange.min);
    if (sort === "price-high") list.sort((a, b) => b.priceRange.min - a.priceRange.min);
    if (sort === "name") list.sort((a, b) => a.model.name.localeCompare(b.model.name));
    return list;
  }, [carsQuery.data?.nodes, sort]);
  const total = carsQuery.data?.pageInfo.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const comparedCars = useMemo<Car[]>(() => cars.filter((car) => comparison.selectedIds.includes(car.id)), [cars, comparison.selectedIds]);

  return <div className="app-container py-7">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow">FIND YOUR NEXT DRIVE</p><h1 className="section-title text-3xl">Explore cars</h1><p className="section-subtitle mt-1">Browse live models, compare specifications and shortlist your favourites.</p></div>
      <button className="inline-flex items-center gap-2 rounded-xl border border-appBorder bg-white px-4 py-2.5 text-sm font-semibold shadow-sm md:hidden" onClick={() => setMobileOpen(true)}><SlidersHorizontal size={16}/> Filters</button>
    </div>
    <div className="mb-5 grid gap-3 rounded-2xl border border-appBorder bg-white p-3 shadow-sm sm:grid-cols-[1fr_auto]">
      <label className="flex items-center gap-3 rounded-xl bg-appBg px-3 py-2"><Search size={18} className="text-textSecondary"/><input value={filters.q ?? ""} onChange={(e) => { setFilter("q", e.target.value || undefined); setPage(1); }} placeholder="Search brand or model..." className="w-full bg-transparent text-sm outline-none"/></label>
      <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-xl border border-appBorder bg-white px-3 py-2 text-sm outline-none"><option value="relevance">Sort: Relevance</option><option value="price-low">Price: Low to high</option><option value="price-high">Price: High to low</option><option value="name">Name: A to Z</option></select>
    </div>
    <FilterChips filters={filters} onClear={(key) => setFilter(key, undefined)}/>
    <div className="mt-5 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="hidden lg:block"><div className="sticky top-24"><FilterSidebar filters={filters} onChange={(key, value) => { setFilter(key, value); setPage(1); }}/></div></aside>
      <section className="min-w-0">
        <div className="mb-4 flex items-center justify-between"><p className="text-sm text-textSecondary"><strong className="text-textPrimary">{total}</strong> cars found</p>{(filters.q || filters.bodyTypes?.length || filters.fuelType || filters.transmission || filters.minPrice || filters.maxPrice) && <button onClick={() => navigate("/browse")} className="inline-flex items-center gap-1 text-xs font-semibold text-brandRed"><RotateCcw size={13}/> Clear all</button>}</div>
        {carsQuery.isError && <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800"><h3 className="font-semibold">We couldn't load the car catalogue.</h3><p className="mt-1 text-sm">{carsQuery.error.message}</p><p className="mt-2 text-xs">Check that your backend is running on port 8000 and the Scrappa API key is configured.</p><button onClick={() => carsQuery.refetch()} className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white">Try again</button></div>}
        {carsQuery.isLoading && <div className="grid gap-4 md:grid-cols-2">{Array.from({length:6}).map((_,i)=><CardSkeleton key={i}/>)}</div>}
        {!carsQuery.isLoading && !carsQuery.isError && cars.length === 0 && <div className="rounded-2xl border border-dashed border-appBorder bg-white px-6 py-14 text-center"><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-appBg"><Search size={20}/></div><h3 className="font-heading text-xl font-bold">No matching cars</h3><p className="mt-2 text-sm text-textSecondary">Try a different search or remove a filter.</p><button onClick={() => navigate("/browse")} className="mt-4 rounded-lg bg-brandRed px-4 py-2 text-sm font-semibold text-white">Reset filters</button></div>}
        {!carsQuery.isError && cars.length > 0 && <div className="grid gap-4 md:grid-cols-2">{cars.map((car) => <CarCard key={car.id} car={car} isCompared={comparison.selectedIds.includes(car.id)} isShortlisted={shortlisted.has(car.id)} onCompareToggle={comparison.toggle} onShortlistToggle={(id) => shortlisted.has(id) ? shortlist.remove(id) : shortlist.save(id)}/>)}</div>}
        {total > pageSize && <div className="mt-7 flex items-center justify-center gap-3"><button disabled={page<=1} onClick={()=>setPage(Math.max(1,page-1))} className="rounded-lg border border-appBorder bg-white px-4 py-2 text-sm disabled:opacity-40">Previous</button><span className="text-sm text-textSecondary">Page {page} of {totalPages}</span><button disabled={page>=totalPages} onClick={()=>setPage(Math.min(totalPages,page+1))} className="rounded-lg border border-appBorder bg-white px-4 py-2 text-sm disabled:opacity-40">Next</button></div>}
      </section>
    </div>
    <FilterSheet open={mobileOpen} onOpenChange={setMobileOpen} filters={filters} onChange={setFilter}/>
    <ComparisonBar selectedCars={comparedCars} onRemove={comparison.remove} show={comparison.showBar}/>
  </div>;
};
export default BrowsePage;
