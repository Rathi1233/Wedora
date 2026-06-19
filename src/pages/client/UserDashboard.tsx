import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  query,
  where,
} from "firebase/firestore";
import { auth, db } from "../../firebase/firebase";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { WeddingAssistant } from "../../components/WeddingAssistant";

// Create custom icons for Leaflet markers
const userIcon = L.divIcon({
  className: "custom-user-marker",
  html: `
    <div class="relative flex items-center justify-center">
      <div class="absolute w-6 h-6 bg-[#c22970] rounded-full opacity-40 animate-ping"></div>
      <div class="relative w-4 h-4 bg-[#c22970] border-2 border-white rounded-full shadow-lg"></div>
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const companyIcon = L.divIcon({
  className: "custom-company-marker",
  html: `
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z" fill="#8B1E4A"/>
    </svg>
  `,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

function UserDashboard() {
  const navigate = useNavigate();

  const [companies, setCompanies] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [userName, setUserName] = useState("");
  const [userLatitude, setUserLatitude] = useState<number | null>(null);
  const [userLongitude, setUserLongitude] = useState<number | null>(null);

  // Store timeouts for auto-dismissal
  const autoDismissTimeouts = useRef<Record<string, { animationTimeout: any; removeTimeout: any }>>({});

  const categories = [
    "Salon",
    "Makeup Artist",
    "Mehendi Artist",
    "Hairstylist",
    "Photography",
    "Bridal Boutique",
    "Jewellery",
    "Decoration",
    "Catering",
    "Wedding Planner",
  ];

  useEffect(() => {
    fetchCompanies();

    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        fetchUser();
        fetchNotifications(user.uid);
      }
    });

    return () => {
      unsubscribe();
      // Clean up all timeouts on unmount
      Object.keys(autoDismissTimeouts.current).forEach((id) => {
        clearTimeout(autoDismissTimeouts.current[id].animationTimeout);
        clearTimeout(autoDismissTimeouts.current[id].removeTimeout);
      });
      autoDismissTimeouts.current = {};
    };
  }, []);

  // Manage auto-dismissal timers when notifications update
  useEffect(() => {
    notifications.forEach((item) => {
      if (item.id && !autoDismissTimeouts.current[item.id] && !item.isDismissing) {
        // Start animation at 7.7 seconds and remove from state at 8.0 seconds
        const animationTimeout = setTimeout(() => {
          setNotifications((prev) =>
            prev.map((n) => (n.id === item.id ? { ...n, isDismissing: true } : n))
          );
        }, 7700);

        const removeTimeout = setTimeout(() => {
          setNotifications((prev) => prev.filter((n) => n.id !== item.id));
          delete autoDismissTimeouts.current[item.id];
        }, 8000);

        autoDismissTimeouts.current[item.id] = {
          animationTimeout,
          removeTimeout,
        };
      }
    });

    // Cleanup timers for any notifications that are no longer in the state
    const currentIds = new Set(notifications.map((n) => n.id));
    Object.keys(autoDismissTimeouts.current).forEach((id) => {
      if (!currentIds.has(id)) {
        clearTimeout(autoDismissTimeouts.current[id].animationTimeout);
        clearTimeout(autoDismissTimeouts.current[id].removeTimeout);
        delete autoDismissTimeouts.current[id];
      }
    });
  }, [notifications]);

  const fetchCompanies = async () => {
    try {
      const snapshot = await getDocs(collection(db, "companies"));
      const list: any[] = [];
      snapshot.forEach((docItem) => {
        list.push({
          id: docItem.id,
          ...docItem.data(),
        });
      });
      setCompanies(list);
    } catch (error) {
      console.log(error);
    }
  };

  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 6371; // km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };

  const findNearest = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setUserLatitude(lat);
        setUserLongitude(lng);
      },
      (error) => {
        console.log(error);
        alert("Please allow location access.");
      }
    );
  };

  const fetchUser = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) {
        setUserName(snap.data().name || "");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchNotifications = async (uid: string) => {
    try {
      const q = query(
        collection(db, "bookings"),
        where("userId", "==", uid)
      );

      const snapshot = await getDocs(q);
      const list: any[] = [];
      snapshot.forEach((docItem) => {
        const data = docItem.data();
        if (data.status !== "Pending") {
          list.push({
            id: docItem.id,
            ...data,
          });
        }
      });

      // Sort in-memory newest first using createdAt
      list.sort((a, b) => {
        const timeA = a.createdAt?.seconds ?? 0;
        const timeB = b.createdAt?.seconds ?? 0;
        return timeB - timeA;
      });

      // Limit to 2 most recent notifications on dashboard
      setNotifications(list.slice(0, 2));
    } catch (error) {
      console.log(error);
    }
  };

  const handleDismissNotification = (id: string) => {
    // Clear and cancel the auto-dismiss timeouts
    if (autoDismissTimeouts.current[id]) {
      clearTimeout(autoDismissTimeouts.current[id].animationTimeout);
      clearTimeout(autoDismissTimeouts.current[id].removeTimeout);
      delete autoDismissTimeouts.current[id];
    }

    // Trigger transition immediately
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isDismissing: true } : item))
    );

    // Remove from state after 300ms transition
    setTimeout(() => {
      setNotifications((prev) => prev.filter((item) => item.id !== id));
    }, 300);
  };

  // Process and compute distances where possible
  const processedCompanies = companies.map((company) => {
    if (
      userLatitude !== null &&
      userLongitude !== null &&
      company.latitude !== undefined &&
      company.latitude !== null &&
      company.latitude !== "" &&
      company.longitude !== undefined &&
      company.longitude !== null &&
      company.longitude !== ""
    ) {
      const companyLat = Number(company.latitude);
      const companyLng = Number(company.longitude);
      if (!isNaN(companyLat) && !isNaN(companyLng)) {
        return {
          ...company,
          distance: calculateDistance(
            userLatitude,
            userLongitude,
            companyLat,
            companyLng
          ),
        };
      }
    }
    return company;
  });

  // Filter based on category and search query
  const filteredCompanies = processedCompanies.filter((company) => {
    const matchesCategory =
      selectedCategory === "" || company.category === selectedCategory;

    const matchesSearch =
      (company.businessName?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (company.category?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (company.address?.toLowerCase().includes(search.toLowerCase()) ?? false);

    return matchesCategory && matchesSearch;
  });

  // Sort based on distance if location is available
  if (userLatitude !== null && userLongitude !== null) {
    filteredCompanies.sort((a, b) => {
      const distA = a.distance !== undefined ? a.distance : Infinity;
      const distB = b.distance !== undefined ? b.distance : Infinity;
      return distA - distB;
    });
  }

  return (
    <div className="min-h-screen bg-[#f8f1f4]">
      {/* Header */}
      <div className="bg-white shadow-sm px-4 md:px-10 py-4 md:py-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1
          className="text-4xl md:text-5xl font-bold text-[#8B1E4A] tracking-wide"
          style={{ fontFamily: "Playfair Display" }}
        >
          WEDORA
        </h1>

        <div className="flex gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={() => navigate("/user/my-bookings")}
            className="px-5 py-2.5 text-sm md:text-base rounded-full border-2 border-[#c22970] text-[#c22970] font-semibold hover:bg-[#c22970] hover:text-white transition cursor-pointer"
          >
            My Bookings
          </button>

          <button
            onClick={() => navigate("/")}
            className="bg-[#c22970] text-white px-5 py-2.5 text-sm md:text-base rounded-full hover:bg-[#aa1f61] transition cursor-pointer font-semibold"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 md:px-10 py-8 md:py-12">
        {/* Hero Welcome Card */}
        <div className="bg-gradient-to-br from-pink-50 to-pink-100/40 border-t-4 border-[#c22970] rounded-3xl p-8 md:p-12 shadow-sm mb-8">
          <h2 className="text-3xl md:text-5xl font-bold text-[#8B1E4A] leading-tight">
            Welcome{userName ? `, ${userName}` : ""}
          </h2>
          <p className="text-gray-600 mt-3 text-base md:text-lg max-w-2xl">
            Find trusted wedding professionals for your special day.
          </p>
        </div>

        {/* Notifications Section */}
        {notifications.length > 0 && (
          <div className="mb-8 space-y-3">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-2xl text-white font-semibold shadow-sm relative pr-12 transition-all duration-300 transform ${
                  item.isDismissing
                    ? "opacity-0 scale-95 max-h-0 py-0 my-0 overflow-hidden"
                    : "opacity-100 scale-100 max-h-40"
                } ${
                  item.status === "Accepted"
                    ? "bg-green-600"
                    : item.status === "Rejected"
                    ? "bg-red-500"
                    : item.status === "Completed"
                    ? "bg-blue-600"
                    : "bg-gray-500"
                }`}
              >
                {item.status === "Accepted"
                  ? `🎉 Your booking for ${item.serviceName} has been accepted!`
                  : item.status === "Rejected"
                  ? `❌ Your booking for ${item.serviceName} has been rejected.`
                  : item.status === "Completed"
                  ? `✅ Your booking for ${item.serviceName} has been completed!`
                  : ""}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDismissNotification(item.id);
                  }}
                  className="absolute top-1/2 -translate-y-1/2 right-4 text-white hover:text-gray-200 text-2xl font-bold leading-none cursor-pointer focus:outline-none transition-colors"
                  aria-label="Dismiss Notification"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Search & Location Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch mt-8">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-pink-400"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search salons, makeup artists, photography..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-6 py-3.5 rounded-full border border-pink-200 outline-none bg-white shadow-sm focus:border-[#c22970] focus:ring-1 focus:ring-[#c22970] transition-all text-gray-700 text-base"
            />
          </div>
          <button
            onClick={findNearest}
            className="bg-[#c22970] text-white px-8 py-3.5 rounded-full hover:bg-[#a81d5e] transition flex items-center justify-center gap-2 cursor-pointer font-semibold shadow-sm shrink-0"
          >
            📍 Near Me
          </button>
        </div>

        {/* Map Container */}
        {userLatitude !== null && userLongitude !== null && (
          <div className="mt-8 w-full h-[400px] rounded-3xl overflow-hidden shadow-lg border border-pink-100 relative z-0">
            <MapContainer
              center={[userLatitude, userLongitude]}
              zoom={13}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              {/* User location marker with pulsing GPS styling */}
              <Marker position={[userLatitude, userLongitude]} icon={userIcon}>
                <Popup>
                  <div className="font-semibold text-center text-[#8B1E4A]">
                    You are here
                  </div>
                </Popup>
              </Marker>

              {/* Company markers */}
              {filteredCompanies.map((company) => {
                if (
                  company.latitude !== undefined &&
                  company.latitude !== null &&
                  company.latitude !== "" &&
                  company.longitude !== undefined &&
                  company.longitude !== null &&
                  company.longitude !== ""
                ) {
                  const companyLat = Number(company.latitude);
                  const companyLng = Number(company.longitude);
                  if (!isNaN(companyLat) && !isNaN(companyLng)) {
                    return (
                      <Marker
                        key={company.id}
                        position={[companyLat, companyLng]}
                        icon={companyIcon}
                      >
                        <Popup>
                          <div className="p-1">
                            <h4 className="font-bold text-base text-[#8B1E4A] m-0">
                              {company.businessName}
                            </h4>
                            <p className="text-xs font-semibold text-gray-500 m-0 mt-0.5">
                              {company.category}
                            </p>
                            <p className="text-xs text-gray-600 m-0 mt-1">
                              📍 {company.address}
                            </p>
                            <p className="text-xs text-gray-600 m-0 mt-1">
                              📞 {company.phone}
                            </p>
                            {company.distance !== undefined && (
                              <p className="text-xs font-semibold text-[#c22970] m-0 mt-1">
                                📍 {company.distance.toFixed(1)} km away
                              </p>
                            )}
                          </div>
                        </Popup>
                      </Marker>
                    );
                  }
                }
                return null;
              })}
            </MapContainer>
          </div>
        )}

        {/* Categories */}
        <div className="mt-12">
          <h3 className="text-2xl font-bold mb-6 text-[#8B1E4A]">
            Categories
          </h3>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setSelectedCategory("")}
              className={`px-6 py-2.5 rounded-full shadow-sm border transition cursor-pointer font-semibold text-sm ${
                selectedCategory === ""
                  ? "bg-[#c22970] text-white border-[#c22970]"
                  : "bg-white text-gray-700 border-pink-100 hover:border-[#c22970] hover:text-[#c22970]"
              }`}
            >
              All
            </button>

            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-2.5 rounded-full shadow-sm border transition cursor-pointer font-semibold text-sm ${
                  selectedCategory === cat
                    ? "bg-[#c22970] text-white border-[#c22970]"
                    : "bg-white text-gray-700 border-pink-100 hover:border-[#c22970] hover:text-[#c22970]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Services */}
        <div className="mt-16">
          <h3 className="text-2xl font-bold text-[#8B1E4A] mb-8">
            Available Services
          </h3>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCompanies.map((company) => (
              <div
                key={company.id}
                onClick={() => navigate(`/company/${company.id}`)}
                className="bg-white rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1.5 border border-pink-50 p-8 cursor-pointer transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Category Badge near the top */}
                  {company.category && (
                    <span className="inline-block bg-pink-50 text-[#8B1E4A] text-xs font-bold px-3 py-1 rounded-full mb-4">
                      {company.category}
                    </span>
                  )}

                  <h2 className="text-2xl md:text-3xl font-bold text-[#8B1E4A] leading-snug">
                    {company.businessName}
                  </h2>

                  <div className="mt-6 space-y-2 text-gray-600">
                    <p className="text-base flex items-start gap-2">
                      <span className="shrink-0 mt-1">📍</span>
                      <span className="leading-relaxed">{company.address}</span>
                    </p>

                    <p className="text-base flex items-center gap-2">
                      <span>📞</span>
                      <span>{company.phone}</span>
                    </p>
                  </div>

                  {/* Green and Prominent Distance Badge */}
                  {company.distance !== undefined && (
                    <div className="mt-4 inline-flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-200 text-sm font-semibold px-3 py-1.5 rounded-full shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                      <span>{company.distance.toFixed(1)} km away</span>
                    </div>
                  )}
                </div>

                <button
                  className="mt-8 w-full bg-[#c22970] text-white py-3.5 rounded-full text-lg font-semibold hover:bg-[#a81d5e] transition cursor-pointer"
                >
                  Explore Services →
                </button>
              </div>
            ))}
          </div>
        </div>
        <WeddingAssistant />
      </div>
    </div>
  );
}

export default UserDashboard;