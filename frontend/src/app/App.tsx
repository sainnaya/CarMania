import { Link, Outlet, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Search, Menu, X, Heart, CarFront } from "lucide-react";

const navItems = [
  { to: "/browse", label: "New Cars" },
  { to: "/used-cars", label: "Used Cars" },
  { to: "/ev", label: "Electric" },
  { to: "/compare", label: "Compare" },
  { to: "/discovery", label: "Smart Advisor" }
];

export const AppShell = () => {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const navClass = ({ isActive }: { isActive: boolean }) => isActive ? "rounded-full bg-zinc-900 px-3 py-2 font-semibold text-white" : "rounded-full px-3 py-2 text-textSecondary transition hover:bg-appBg hover:text-textPrimary";
  return <div className="min-h-screen bg-appBg text-textPrimary">
    <header className="sticky top-0 z-40 border-b border-appBorder/80 bg-white/90 backdrop-blur-xl">
      <div className="app-container flex min-h-[72px] items-center gap-4 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-950 text-white"><CarFront size={22}/></span><span className="font-heading text-xl font-extrabold tracking-tight">Car<span className="text-brandRed">Mania</span><span className="ml-1 block text-[9px] font-semibold uppercase tracking-[.24em] text-textSecondary">Drive your decision</span></span></Link>
        <form className="hidden min-w-0 flex-1 items-center rounded-full border border-appBorder bg-appBg px-4 py-2.5 lg:flex" onSubmit={(event)=>{event.preventDefault();navigate(`/browse?q=${encodeURIComponent(search)}`);}}><Search size={16} className="text-textSecondary"/><input value={search} onChange={(event)=>setSearch(event.target.value)} placeholder="Search brand, model or budget" className="ml-2 w-full bg-transparent text-sm outline-none placeholder:text-textSecondary/70"/></form>
        <nav className="ml-auto hidden items-center gap-1 text-sm lg:flex">{navItems.map((item)=><NavLink key={item.to} to={item.to} className={navClass}>{item.label}</NavLink>)}</nav>
        <Link to="/shortlist" aria-label="My shortlist" className="hidden rounded-full border border-appBorder p-2.5 text-textPrimary hover:bg-appBg sm:inline-flex"><Heart size={17}/></Link>
        <Link to="/login" className="hidden rounded-full bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brandRed sm:inline-flex">Sign in</Link>
        <button onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle navigation" className="ml-auto rounded-lg border border-appBorder p-2 lg:hidden">{menuOpen?<X size={20}/>:<Menu size={20}/>}</button>
      </div>
      {menuOpen&&<div className="border-t border-appBorder bg-white px-4 py-3 lg:hidden"><form className="mb-3 flex items-center rounded-xl bg-appBg px-3 py-2" onSubmit={(e)=>{e.preventDefault();navigate(`/browse?q=${encodeURIComponent(search)}`);setMenuOpen(false);}}><Search size={16}/><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search cars..." className="ml-2 w-full bg-transparent text-sm outline-none"/></form><nav className="grid grid-cols-2 gap-2">{navItems.map((item)=><NavLink key={item.to} to={item.to} onClick={()=>setMenuOpen(false)} className={navClass}>{item.label}</NavLink>)}<NavLink to="/shortlist" onClick={()=>setMenuOpen(false)} className={navClass}>My Shortlist</NavLink></nav></div>}
    </header>
    <main><Outlet/></main>
    <footer className="mt-16 bg-zinc-950 py-12 text-white"><div className="app-container grid gap-8 sm:grid-cols-2 lg:grid-cols-4"><div><Link to="/" className="font-heading text-2xl font-extrabold">CarMania</Link><p className="mt-3 max-w-xs text-sm leading-6 text-white/60">A smarter way to discover, compare and shortlist cars in India.</p></div><div><h4 className="font-semibold">Explore</h4><div className="mt-3 grid gap-2 text-sm text-white/65"><Link to="/browse">New cars</Link><Link to="/used-cars">Used cars</Link><Link to="/ev">Electric cars</Link></div></div><div><h4 className="font-semibold">Tools</h4><div className="mt-3 grid gap-2 text-sm text-white/65"><Link to="/compare">Compare cars</Link><Link to="/discovery">Smart advisor</Link><Link to="/shortlist">My shortlist</Link></div></div><div><h4 className="font-semibold">CarMania</h4><p className="mt-3 text-sm leading-6 text-white/60">Live catalogue data and helpful tools to make your next car decision easier.</p></div></div><div className="app-container mt-9 border-t border-white/15 pt-5 text-xs text-white/45">© {new Date().getFullYear()} CarMania. All rights reserved. Prices and specifications may vary by variant and location.</div></footer>
  </div>;
};
