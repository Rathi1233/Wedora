import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../../firebase/firebase";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { WeddingAssistant } from "../../components/WeddingAssistant";

type Service = {
  id: string;
  companyId?: string;
  serviceName?: string;
  category?: string;
  price?: number | string;
  duration?: string;
  description?: string;
  imageUrl?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  createdAt?: any;
  companyName?: string;
  companyAddress?: string;
  companyPhone?: string;
  distance?: number;
};

const categories = [
  "Bridal Makeup",
  "Party Makeup",
  "Hair Styling",
  "Mehendi",
  "Nail Art",
  "Saree Draping",
  "Photography",
];

const markerIcon = L.divIcon({
  className: "wedora-service-marker",
  html: '<div style="width:18px;height:18px;border-radius:50%;background:#c22970;border:3px solid white;box-shadow:0 2px 8px #0004"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function UserDashboard() {
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [userLatitude, setUserLatitude] = useState<number | null>(null);
  const [userLongitude, setUserLongitude] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    const loadMarketplace = async () => {
      setLoading(true);
      setLoadError("");
      try {
        // Services are stored in the "services" collection by AddService.tsx.
        // Fetch services independently so a company-profile permission issue
        // cannot hide services that customers are allowed to read.
        const serviceSnapshot = await getDocs(collection(db, "services"));

        let companyById = new Map<string, any>();
        try {
          const companySnapshot = await getDocs(collection(db, "companies"));
          companySnapshot.forEach((companyDoc) => {
            companyById.set(companyDoc.id, companyDoc.data());
          });
        } catch (companyError) {
          console.warn("Company profiles could not be read; showing services without vendor details.", companyError);
        }

        const serviceList: Service[] = serviceSnapshot.docs.map((serviceDoc) => {
          const data = serviceDoc.data();
          const company = data.companyId ? companyById.get(data.companyId) : undefined;
          return {
            id: serviceDoc.id,
            ...data,
            companyName: company?.businessName || company?.name || "Wedding professional",
            companyAddress: company?.address || "",
            companyPhone: company?.phone || "",
            // Prefer the company's saved location if the service has no coordinates.
            latitude: data.latitude ?? company?.latitude ?? null,
            longitude: data.longitude ?? company?.longitude ?? null,
          } as Service;
        });

        if (active) setServices(serviceList);
      } catch (error: any) {
        console.error("Unable to load Wedora services:", error);
        if (active) {
          setLoadError(
            error?.code === "permission-denied"
              ? "Firebase denied access to the services collection. Please check your Firestore security rules."
              : error?.message || "Could not load services. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      // Wait until Firebase has restored the authentication session before
      // making Firestore requests protected by request.auth != null.
      if (!user) {
        if (active) {
          setLoading(false);
          navigate("/login");
        }
        return;
      }

      await loadMarketplace();
      try {
        const [userSnapshot, bookingSnapshot] = await Promise.all([
          getDoc(doc(db, "users", user.uid)),
          getDocs(query(collection(db, "bookings"), where("userId", "==", user.uid))),
        ]);
        if (!active) return;
        if (userSnapshot.exists()) setUserName(userSnapshot.data().name || "");
        const recent = bookingSnapshot.docs
          .map((bookingDoc) => ({ id: bookingDoc.id, ...bookingDoc.data() }))
          .filter((booking: any) => booking.status !== "Pending")
          .sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
          .slice(0, 2);
        setNotifications(recent);
      } catch (error) {
        console.error("Unable to load customer information:", error);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const toRad = (value: number) => (value * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const findNearest = () => {
    if (!navigator.geolocation) {
      window.alert("Geolocation is not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLatitude(position.coords.latitude);
        setUserLongitude(position.coords.longitude);
        setSortBy("nearest");
      },
      () => window.alert("Please allow location access to find nearby services.")
    );
  };

  const enrichedServices = useMemo(() => services.map((service) => {
    if (userLatitude === null || userLongitude === null) return service;
    const lat = Number(service.latitude);
    const lng = Number(service.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return service;
    return { ...service, distance: calculateDistance(userLatitude, userLongitude, lat, lng) };
  }), [services, userLatitude, userLongitude]);

  const filteredServices = useMemo(() => {
    const term = search.trim().toLowerCase();
    const result = enrichedServices.filter((service) => {
      const matchesCategory = !selectedCategory || service.category === selectedCategory;
      const searchable = [
        service.serviceName,
        service.category,
        service.companyName,
        service.companyAddress,
        service.description,
      ].join(" ").toLowerCase();
      return matchesCategory && (!term || searchable.includes(term));
    });

    return [...result].sort((a, b) => {
      if (sortBy === "price-low") return Number(a.price || 0) - Number(b.price || 0);
      if (sortBy === "price-high") return Number(b.price || 0) - Number(a.price || 0);
      if (sortBy === "nearest") return (a.distance ?? Infinity) - (b.distance ?? Infinity);
      const timeA = a.createdAt?.seconds || 0;
      const timeB = b.createdAt?.seconds || 0;
      return timeB - timeA;
    });
  }, [enrichedServices, search, selectedCategory, sortBy]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
      window.alert("Unable to log out. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f3f5] text-slate-800">
      <header className="sticky top-0 z-40 border-b border-pink-100 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-3 sm:px-7">
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="text-left">
            <span className="block font-serif text-3xl font-bold tracking-[0.12em] text-[#8B1E4A]">WEDORA</span>
            <span className="hidden text-[10px] uppercase tracking-[0.2em] text-[#a17d8e] sm:block">Find your perfect wedding team</span>
          </button>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden text-sm text-slate-500 md:inline">Hello{userName ? `, ${userName}` : ""}</span>
            <button onClick={() => navigate("/user/my-bookings")} className="rounded-full border border-[#c22970] px-4 py-2 text-sm font-semibold text-[#b12667] transition hover:bg-pink-50">My Bookings</button>
            <button onClick={handleLogout} className="rounded-full bg-[#c22970] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#a51e5d]">Logout</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 lg:py-9">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#7f2449] via-[#9b2a5b] to-[#c45a86] px-6 py-10 text-white shadow-lg sm:px-10 lg:px-14 lg:py-12">
          <div className="relative z-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-pink-100">The Wedora marketplace</p>
            <h1 className="mt-3 font-serif text-3xl font-semibold sm:text-5xl">Find everything for your big day.</h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/85 sm:text-base">Discover wedding services, compare prices and connect with talented professionals across Chennai.</p>
            <button onClick={() => document.getElementById("marketplace")?.scrollIntoView({ behavior: "smooth" })} className="mt-6 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#8B1E4A] shadow transition hover:-translate-y-0.5">Explore services ↓</button>
          </div>
          <div className="pointer-events-none absolute -right-8 -top-16 text-[250px] leading-none opacity-15">✿</div>
          <div className="pointer-events-none absolute bottom-[-70px] right-40 text-[190px] leading-none opacity-10">✧</div>
        </section>

        {notifications.length > 0 && (
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {notifications.map((item: any) => (
              <div key={item.id} className={`rounded-xl px-4 py-3 text-sm font-medium text-white ${item.status === "Accepted" ? "bg-emerald-600" : item.status === "Rejected" ? "bg-rose-600" : "bg-sky-700"}`}>
                {item.status === "Accepted" ? "🎉" : item.status === "Rejected" ? "❌" : "✓"} Your booking for {item.serviceName} is {String(item.status).toLowerCase()}.
              </div>
            ))}
          </div>
        )}

        <section id="marketplace" className="scroll-mt-24 pt-8">
          <div className="flex flex-col gap-4 rounded-2xl border border-pink-100 bg-white p-4 shadow-sm md:flex-row">
            <div className="relative flex-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-[#c45a86]">⌕</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search makeup, mehendi, photography, service or vendor..." className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-[#c22970] focus:bg-white focus:ring-2 focus:ring-pink-100" />
            </div>
            <button onClick={findNearest} className="rounded-xl bg-[#c22970] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#a51e5d]">📍 Find near me</button>
          </div>
        </section>

        <section className="pt-8">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b17a91]">Browse by category</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#7f2449]">Shop wedding services</h2>
            </div>
            <button onClick={() => setSelectedCategory("")} className="text-sm font-semibold text-[#b12667] hover:underline">Clear filters</button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {["", ...categories].map((category) => (
              <button key={category || "all"} onClick={() => setSelectedCategory(category)} className={`shrink-0 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${selectedCategory === category ? "border-[#c22970] bg-[#c22970] text-white shadow-sm" : "border-slate-200 bg-white text-slate-700 hover:border-pink-300 hover:text-[#a51e5d]"}`}>
                {category || "All services"}
              </button>
            ))}
          </div>
        </section>

        {userLatitude !== null && userLongitude !== null && (
          <section className="mt-6 overflow-hidden rounded-2xl border border-pink-100 bg-white p-2 shadow-sm">
            <div className="px-3 py-2 text-sm font-semibold text-[#7f2449]">Services near your location</div>
            <div className="h-[300px] overflow-hidden rounded-xl">
              <MapContainer center={[userLatitude, userLongitude]} zoom={12} style={{ height: "100%", width: "100%" }}>
                <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[userLatitude, userLongitude]}><Popup>You are here</Popup></Marker>
                {filteredServices.map((service) => {
                  const lat = Number(service.latitude);
                  const lng = Number(service.longitude);
                  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
                  return <Marker key={service.id} position={[lat, lng]} icon={markerIcon}><Popup><strong>{service.serviceName}</strong><br />{service.companyName}<br />₹{service.price}</Popup></Marker>;
                })}
              </MapContainer>
            </div>
          </section>
        )}

        <section className="pt-9">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b17a91]">Handpicked for your celebration</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#7f2449] sm:text-3xl">
                {selectedCategory || "Available services"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{loading ? "Fetching services from Wedora..." : `${filteredServices.length} service${filteredServices.length === 1 ? "" : "s"} found`}</p>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              Sort by
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium outline-none focus:border-[#c22970]">
                <option value="newest">Newest first</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                {userLatitude !== null && <option value="nearest">Nearest first</option>}
              </select>
            </label>
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => <div key={index} className="h-[340px] animate-pulse rounded-2xl bg-white shadow-sm"><div className="h-48 rounded-t-2xl bg-pink-100" /><div className="space-y-3 p-4"><div className="h-4 w-2/3 rounded bg-slate-100" /><div className="h-4 w-1/2 rounded bg-slate-100" /><div className="h-8 rounded bg-slate-100" /></div></div>)}
            </div>
          ) : loadError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
              <p className="font-semibold text-rose-800">We couldn't load the services.</p>
              <p className="mt-2 text-sm text-rose-700">{loadError}</p>
              <button onClick={() => window.location.reload()} className="mt-4 rounded-full bg-[#c22970] px-5 py-2 text-sm font-semibold text-white">Try again</button>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-pink-200 bg-white px-6 py-14 text-center">
              <div className="text-5xl">🪷</div>
              <h3 className="mt-4 font-serif text-xl font-semibold text-[#7f2449]">{services.length === 0 ? "No services have been listed yet" : "No matching services found"}</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">{services.length === 0 ? "When a wedding professional adds a service, it will appear here automatically. If you have already added services, check that they are saved in the Firestore 'services' collection and that your rules allow customers to read them." : "Try another search term or clear the selected category to see more services."}</p>
              <button onClick={() => { setSearch(""); setSelectedCategory(""); }} className="mt-5 rounded-full border border-[#c22970] px-5 py-2.5 text-sm font-semibold text-[#a51e5d] hover:bg-pink-50">Clear search and filters</button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredServices.map((service) => (
                <article key={service.id} onClick={() => navigate(`/service/${service.id}`)} className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <div className="relative h-52 overflow-hidden bg-gradient-to-br from-pink-100 to-rose-50">
                    {service.imageUrl ? <img src={service.imageUrl} alt={service.serviceName || "Wedding service"} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <div className="flex h-full items-center justify-center text-6xl">💐</div>}
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#8b1e4a] shadow-sm">{service.category || "Wedding service"}</span>
                    {service.distance !== undefined && <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm">{service.distance.toFixed(1)} km away</span>}
                  </div>
                  <div className="p-4">
                    <p className="truncate text-xs font-medium text-slate-500">{service.companyName}</p>
                    <h3 className="mt-1 line-clamp-2 min-h-[48px] font-semibold text-slate-800 transition group-hover:text-[#a51e5d]">{service.serviceName || "Wedding service"}</h3>
                    <p className="mt-2 line-clamp-2 min-h-[40px] text-xs leading-5 text-slate-500">{service.description || "Connect with this wedding professional to learn more."}</p>
                    <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3">
                      <div>
                        <p className="text-[11px] text-slate-400">Starting from</p>
                        <p className="text-xl font-bold text-[#8b1e4a]">₹{Number(service.price || 0).toLocaleString("en-IN")}</p>
                      </div>
                      <span className="rounded-full bg-[#c22970] px-4 py-2 text-xs font-semibold text-white transition group-hover:bg-[#a51e5d]">View details →</span>
                    </div>
                    <p className="mt-3 truncate text-[11px] text-slate-400">{service.duration ? `Duration: ${service.duration}` : service.companyAddress}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-12">
          <WeddingAssistant />
        </section>
      </main>
    </div>
  );
}

export default UserDashboard;
