import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Fuel, Gauge, Settings2, Users, Heart, GitCompareArrows } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getAllLiveCars } from "../../data/catalog";
import { LazyImage } from "../../components/LazyImage";
import { EMICalculator } from "../../components/EMICalculator";
import { CarCard } from "../../components/CarCard";
import { useComparisonStore } from "../../features/comparison/store";
import { useShortlist } from "../../features/shortlist/hooks/useShortlist";
import { formatPrice } from "../../utils/formatPrice";
import { formatMileage } from "../../utils/formatMileage";

const CarDetailPage = () => {
  const { id = "" } = useParams<{id:string}>();
  const carsQuery = useQuery({ queryKey:["liveCars"], queryFn:getAllLiveCars, staleTime:5*60*1000 });
  const car = carsQuery.data?.find((item)=>item.id===id);
  const similar = useMemo(()=>carsQuery.data?.filter((item)=>item.id!==id && (item.model.bodyType===car?.model.bodyType || item.make.id===car?.make.id)).slice(0,4) ?? [],[carsQuery.data,car,id]);
  const compare = useComparisonStore((state)=>state.toggle);
  const { save, shortlist } = useShortlist();
  const isSaved = shortlist.some((item)=>item.variantId===id);
  if (carsQuery.isLoading) return <div className="app-container py-16 text-center">Loading car details...</div>;
  if (carsQuery.isError || !car) return <div className="app-container py-16"><div className="card-surface p-8 text-center"><h1 className="text-2xl font-bold">Car details unavailable</h1><p className="mt-2 text-sm text-textSecondary">This model could not be found in the current live catalogue.</p><Link to="/browse" className="mt-5 inline-flex rounded-lg bg-brandRed px-4 py-2 text-white">Back to cars</Link></div></div>;
  return <div className="app-container py-7">
    <Link to="/browse" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-textSecondary hover:text-brandRed"><ArrowLeft size={16}/> Back to all cars</Link>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-5">
        <div className="overflow-hidden rounded-3xl border border-appBorder bg-white shadow-card"><div className="relative bg-slate-100"><LazyImage src={car.images[0]} alt={`${car.make.name} ${car.model.name}`} width={1000} eager className="h-[260px] w-full object-cover sm:h-[420px]"/><span className="absolute left-4 top-4 rounded-full bg-black/80 px-3 py-1 text-xs font-bold text-white">LIVE MODEL</span></div><div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-4"><div><Fuel size={17} className="mb-2 text-brandRed"/><p className="text-xs text-textSecondary">Fuel</p><p className="mt-1 text-sm font-semibold">{car.fuelType}</p></div><div><Settings2 size={17} className="mb-2 text-brandRed"/><p className="text-xs text-textSecondary">Transmission</p><p className="mt-1 text-sm font-semibold">{car.transmission}</p></div><div><Gauge size={17} className="mb-2 text-brandRed"/><p className="text-xs text-textSecondary">Mileage</p><p className="mt-1 text-sm font-semibold">{formatMileage(car.topMileage)}</p></div><div><Users size={17} className="mb-2 text-brandRed"/><p className="text-xs text-textSecondary">Seating</p><p className="mt-1 text-sm font-semibold">{car.seatingCapacity} seats</p></div></div></div>
        <section className="rounded-3xl border border-appBorder bg-white p-5"><h2 className="font-heading text-xl font-bold">Overview</h2><p className="mt-2 text-sm leading-7 text-textSecondary">Explore the {car.make.name} {car.model.name}, including its available fuel options, transmission, body style and starting price. Specifications shown here are based on the live catalogue response.</p><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-appBg p-4"><p className="text-xs text-textSecondary">Body type</p><p className="mt-1 font-semibold">{car.model.bodyType}</p></div><div className="rounded-xl bg-appBg p-4"><p className="text-xs text-textSecondary">Engine</p><p className="mt-1 font-semibold">Check variant details</p></div></div></section>
      </div>
      <aside className="space-y-4"><div className="sticky top-24 rounded-3xl border border-appBorder bg-white p-5 shadow-card"><p className="eyebrow">{car.make.name}</p><h1 className="mt-1 font-heading text-2xl font-bold">{car.model.name}</h1><p className="mt-2 text-xs text-textSecondary">{car.variant}</p><p className="mt-5 text-xs text-textSecondary">Starting ex-showroom price</p><p className="mt-1 font-numeric text-3xl font-bold text-brandRed">{formatPrice(car.priceRange.min)}</p>{car.priceRange.max>car.priceRange.min&&<p className="mt-1 text-xs text-textSecondary">Up to {formatPrice(car.priceRange.max)}</p>}<button onClick={()=>isSaved?undefined:save(id)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brandRed px-4 py-3 text-sm font-bold text-white"><Heart size={16}/>{isSaved?"Saved to shortlist":"Add to shortlist"}</button><button onClick={()=>compare(id)} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-appBorder px-4 py-3 text-sm font-semibold"><GitCompareArrows size={16}/> Add to compare</button></div><EMICalculator principal={car.priceRange.min}/></aside>
    </div>
    {similar.length>0&&<section className="mt-10"><div className="section-heading"><div><h2 className="section-title">Similar cars</h2><p className="section-subtitle">More models you may want to explore</p></div></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{similar.map((item)=><CarCard key={item.id} car={item}/>)}</div></section>}
  </div>;
};
export default CarDetailPage;
