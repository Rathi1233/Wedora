import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase/firebase";

type MarketplaceService = {
  id: string;
  serviceName?: string;
  category?: string;
  price?: number | string;
  duration?: string;
  description?: string;
  imageUrl?: string;
  companyId?: string;
  companyName?: string;
  createdAt?: any;
};

const categories = [
  "All",
  "Bridal Makeup",
  "Party Makeup",
  "Hair Styling",
  "Mehendi",
  "Nail Art",
  "Saree Draping",
  "Photography",
];

function LandingPage() {
  const navigate = useNavigate();
  const [services, setServices] = useState<MarketplaceService[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadPublicMarketplace = async () => {
      setLoading(true);
      setError("");
      try {
        // Public browsing reads only published service documents. No user login is needed.
        const serviceSnapshot = await getDocs(collection(db, "services"));
        let companyNames: Record<string, string> = {};
        try {
          const companySnapshot = await getDocs(collection(db, "publicCompanies"));
          companySnapshot.forEach((companyDoc) => {
            const data = companyDoc.data();
            companyNames[companyDoc.id] = data.businessName || data.name || "Wedding professional";
          });
        } catch (companyError) {
          console.warn("Vendor names unavailable; services will still be shown.", companyError);
        }

        const serviceList = serviceSnapshot.docs.map((serviceDoc) => {
          const data = serviceDoc.data();
          return {
            id: serviceDoc.id,
            ...data,
            companyName: companyNames[data.companyId] || "Wedding professional",
          } as MarketplaceService;
        });

        if (active) {
          setServices(serviceList);
        }
      } catch (fetchError: any) {
        console.error("Public marketplace fetch failed:", fetchError);
        if (active) {
          setError(fetchError?.code === "permission-denied"
            ? "Public access to the services collection is not enabled yet. Please update the Firestore rules as shown below."
            : fetchError?.message || "We couldn't load services. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPublicMarketplace();
    return () => { active = false; };
  }, []);

  const visibleServices = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = services.filter((service) => {
      const matchesCategory = category === "All" || service.category === category;
      const text = [service.serviceName, service.category, service.companyName, service.description].join(" ").toLowerCase();
      return matchesCategory && (!term || text.includes(term));
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === "price-low") return Number(a.price || 0) - Number(b.price || 0);
      if (sortBy === "price-high") return Number(b.price || 0) - Number(a.price || 0);
      return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
    });
  }, [services, search, category, sortBy]);

  const openService = (id: string) => navigate(`/service/${id}`);

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-[#172337]">
      {/* Marketplace header: browsing is public; account actions are optional. */}
      <header className="sticky top-0 z-50 shadow-md">
        <div className="bg-[#172337] text-white">
          <div className="mx-auto flex max-w-[1600px] items-center gap-4 px-4 py-3 lg:px-7">
            <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="shrink-0 text-left">
              <span className="block font-serif text-3xl font-bold tracking-[0.12em] text-white">WEDORA</span>
              <span className="hidden text-[9px] uppercase tracking-[0.2em] text-pink-200 sm:block">Wedding marketplace</span>
            </button>
            <div className="hidden min-w-[150px] text-xs leading-5 text-slate-200 md:block">
              <span className="block text-slate-400">Discover services in</span>
              <strong>Chennai & nearby</strong>
            </div>
            <form onSubmit={(event) => { event.preventDefault(); document.getElementById("marketplace-services")?.scrollIntoView({ behavior: "smooth" }); }} className="flex min-w-0 flex-1 overflow-hidden rounded-lg bg-white">
              <select aria-label="Select category" value={category} onChange={(event) => setCategory(event.target.value)} className="hidden max-w-[155px] border-r border-slate-200 bg-slate-100 px-3 text-sm text-slate-700 outline-none sm:block">
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search bridal makeup, mehendi, photography..." className="min-w-0 flex-1 px-4 py-3 text-sm text-slate-800 outline-none" />
              <button type="submit" aria-label="Search services" className="bg-[#e9a33a] px-5 text-xl text-[#172337] hover:bg-[#f4b64f]">⌕</button>
            </form>
            <div className="hidden items-center gap-4 sm:flex">
              <button onClick={() => navigate("/login")} className="text-left text-xs leading-4 text-slate-200 hover:text-white"><span className="block text-slate-400">Welcome</span><strong>Sign in</strong></button>
              <button onClick={() => navigate("/login")} className="text-left text-xs leading-4 text-slate-200 hover:text-white"><span className="block text-slate-400">Your</span><strong>Bookings</strong></button>
            </div>
            <button onClick={() => navigate("/register")} className="shrink-0 rounded-md bg-[#c22970] px-3 py-2 text-xs font-bold text-white hover:bg-[#a51e5d] sm:px-4 sm:text-sm">Join Wedora</button>
          </div>
        </div>
        <nav className="overflow-x-auto bg-[#25364d] text-white">
          <div className="mx-auto flex max-w-[1600px] items-center gap-7 whitespace-nowrap px-4 py-2.5 text-xs font-medium sm:text-sm lg:px-7">
            <a href="#top" className="hover:text-pink-200">☰ All</a>
            <a href="#marketplace-services" onClick={() => setCategory("All")} className="hover:text-pink-200">Explore all</a>
            {categories.slice(1).map((item) => <button key={item} onClick={() => { setCategory(item); document.getElementById("marketplace-services")?.scrollIntoView({ behavior: "smooth" }); }} className="hover:text-pink-200">{item}</button>)}
            <a href="#how-it-works" className="hover:text-pink-200">How Wedora works</a>
          </div>
        </nav>
      </header>

      <main id="top" className="mx-auto max-w-[1600px] px-3 pb-12 sm:px-5">
        {/* Main hero: clear message, useful benefits and a visual focal point */}
        <section className="relative -mx-1 mt-3 overflow-hidden rounded-2xl bg-gradient-to-br from-[#681d3d] via-[#922750] to-[#c65b83] text-white shadow-lg">
          <div className="pointer-events-none absolute -right-20 -top-28 h-[430px] w-[430px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-5 -top-12 h-[300px] w-[300px] rounded-full border border-white/10" />
          <div className="grid min-h-[340px] items-center gap-8 px-7 py-10 sm:px-12 lg:min-h-[390px] lg:grid-cols-[1.2fr_0.8fr] lg:px-16">
            <div className="relative z-10 max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-pink-100">
                <span className="h-1.5 w-1.5 rounded-full bg-[#f6c76b]" />
                Your wedding starts here
              </p>
              <h1 className="mt-5 max-w-2xl font-serif text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.65rem]">
                Find the people who make your day unforgettable.
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-white/85 sm:text-base">
                Explore trusted wedding artists and services around Chennai. Compare their work, check prices and choose what feels right for you.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-white/90">
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2">✦ Browse without signing in</span>
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2">♡ Compare services & prices</span>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button onClick={() => document.getElementById("marketplace-services")?.scrollIntoView({ behavior: "smooth" })} className="rounded-lg bg-white px-5 py-3 text-sm font-bold text-[#792044] shadow-md transition hover:-translate-y-0.5 hover:bg-pink-50">
                  Explore wedding services <span aria-hidden="true">→</span>
                </button>
                <span className="text-xs text-white/75">Free to explore · Sign in only to book</span>
              </div>
            </div>

            <div className="relative hidden min-h-[260px] items-center justify-center lg:flex">
              <div className="absolute h-[255px] w-[255px] rounded-full bg-[#f4c9d7]/15 blur-2xl" />
              <div className="relative flex h-[245px] w-[245px] items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-white/20 to-white/5 shadow-2xl">
                <div className="absolute inset-4 rounded-full border border-white/20" />
                <div className="text-center">
                  <div className="font-serif text-[88px] leading-none text-[#ffe8ef]">❀</div>
                  <p className="mt-2 font-serif text-2xl font-semibold tracking-wide text-white">Your day.</p>
                  <p className="font-serif text-2xl italic text-pink-100">Your way.</p>
                </div>
              </div>
              <div className="absolute right-0 top-5 rounded-xl border border-white/20 bg-[#fff9fb]/95 px-4 py-3 text-[#762343] shadow-lg">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#a66b84]">Discover</span>
                <span className="text-sm font-semibold">Local wedding pros</span>
              </div>
              <div className="absolute bottom-4 left-0 rounded-xl border border-white/20 bg-[#fff9fb]/95 px-4 py-3 text-[#762343] shadow-lg">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#a66b84]">Choose with ease</span>
                <span className="text-sm font-semibold">Compare · Connect · Celebrate</span>
              </div>
            </div>
          </div>
        </section>

        {/* Quick browse cards */}
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">Shop by wedding category</h2>
            <button onClick={() => { setCategory("All"); setSearch(""); }} className="text-xs font-semibold text-[#a51e5d] hover:underline">View all</button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {[
              ["💄", "Bridal Makeup"],
              ["💇‍♀️", "Hair Styling"],
              ["🌿", "Mehendi"],
              ["📸", "Photography"],
              ["💅", "Nail Art"],
              ["🥻", "Saree Draping"],
              ["✨", "Party Makeup"],
            ].map(([icon, name]) => (
              <button key={name} onClick={() => { setCategory(name); document.getElementById("marketplace-services")?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-xl bg-[#faf7f9] p-4 text-center transition hover:bg-pink-50 hover:shadow-sm">
                <span className="block text-3xl">{icon}</span><span className="mt-2 block text-xs font-semibold text-slate-700">{name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Dynamic catalogue */}
        <section id="marketplace-services" className="scroll-mt-36 mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a66b84]">Discover local professionals</p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#762343] sm:text-3xl">{category === "All" ? "Available wedding services" : category}</h2>
              <p className="mt-1 text-sm text-slate-500">{loading ? "Loading marketplace..." : `${visibleServices.length} services available to explore`}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#c22970]">
                <option value="newest">Newest arrivals</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
              <button onClick={() => { setCategory("All"); setSearch(""); }} className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50">Clear</button>
            </div>
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto border-b border-slate-100 pb-4">
            {categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${category === item ? "bg-[#c22970] text-white" : "bg-slate-100 text-slate-700 hover:bg-pink-100"}`}>{item}</button>)}
          </div>

          {loading ? (
            <div className="grid gap-4 pt-5 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, index) => <div key={index} className="h-72 animate-pulse rounded-xl bg-slate-100" />)}</div>
          ) : error ? (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
              <h3 className="font-bold text-rose-800">Marketplace services couldn't be loaded</h3>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-rose-700">{error}</p>
              <p className="mt-3 text-xs text-rose-700">To browse without login, Firestore must allow public read access to the services collection only.</p>
              <button onClick={() => window.location.reload()} className="mt-4 rounded-lg bg-[#c22970] px-5 py-2.5 text-sm font-bold text-white">Try again</button>
            </div>
          ) : visibleServices.length === 0 ? (
            <div className="py-16 text-center">
              <div className="text-5xl">🛍️</div>
              <h3 className="mt-4 text-lg font-bold text-slate-800">{services.length ? "No services match your search" : "No services listed yet"}</h3>
              <p className="mt-2 text-sm text-slate-500">{services.length ? "Try a different category or search term." : "Services added by Wedora professionals will appear here."}</p>
              <button onClick={() => { setCategory("All"); setSearch(""); }} className="mt-4 text-sm font-bold text-[#a51e5d] hover:underline">Show all services</button>
            </div>
          ) : (
            <div className="grid gap-4 pt-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleServices.map((service) => (
                <article key={service.id} onClick={() => openService(service.id)} className="group cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:border-pink-200 hover:shadow-lg">
                  <div className="relative h-48 bg-gradient-to-br from-pink-100 to-rose-50">
                    {service.imageUrl ? <img src={service.imageUrl} alt={service.serviceName || "Wedding service"} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-6xl">💐</div>}
                    <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#8b1e4a] shadow">{service.category || "Wedding service"}</span>
                  </div>
                  <div className="p-4">
                    <p className="truncate text-xs text-slate-500">{service.companyName || "Wedora professional"}</p>
                    <h3 className="mt-1 min-h-10 line-clamp-2 text-sm font-semibold text-slate-800 group-hover:text-[#a51e5d]">{service.serviceName || "Wedding service"}</h3>
                    <p className="mt-2 line-clamp-2 min-h-9 text-xs leading-5 text-slate-500">{service.description || "Explore this service and contact the professional for details."}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                      <div><span className="block text-[10px] text-slate-400">Starting from</span><strong className="text-lg text-[#7f2449]">₹{Number(service.price || 0).toLocaleString("en-IN")}</strong></div>
                      <span className="rounded-md bg-[#fff0f5] px-3 py-2 text-xs font-bold text-[#a51e5d]">View details →</span>
                    </div>
                    {service.duration && <p className="mt-2 text-[11px] text-slate-400">Duration: {service.duration}</p>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="how-it-works" className="mt-6 grid gap-4 rounded-2xl bg-[#172337] p-6 text-white sm:grid-cols-3 sm:p-8">
          {[["01", "Browse freely", "Explore available services without creating an account."], ["02", "Compare your options", "Check photos, descriptions, categories and prices."], ["03", "Sign in when you book", "Login is requested only when you want to place a booking."]].map(([number, title, detail]) => <div key={number}><span className="text-xs font-bold text-pink-300">{number}</span><h3 className="mt-2 font-serif text-xl font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{detail}</p></div>)}
        </section>
      </main>

      <footer className="bg-[#101a29] px-5 py-7 text-center text-xs text-slate-300">
        <p className="font-serif text-2xl font-bold tracking-[0.15em] text-white">WEDORA</p>
        <p className="mt-2">Discover · Compare · Book · Celebrate</p>
        <div className="mt-4 flex justify-center gap-5"><button onClick={() => navigate("/login")} className="hover:text-white">Login</button><button onClick={() => navigate("/register")} className="hover:text-white">Register</button></div>
      </footer>
    </div>
  );
}

export default LandingPage;
