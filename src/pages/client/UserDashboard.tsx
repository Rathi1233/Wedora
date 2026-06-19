import { useEffect, useState } from "react";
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




function UserDashboard() {
  const navigate = useNavigate();

 const [companies, setCompanies] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [userName, setUserName] = useState("");
  const [userLatitude, setUserLatitude] = useState<number | null>(null);
const [userLongitude, setUserLongitude] = useState<number | null>(null);

  const categories = [
    "Bridal Makeup",
    "Hair Styling",
    "Mehendi",
    "Photography",
    "Nail Art",
    "Saree Draping",
  ];

 useEffect(() => {
  fetchCompanies();

  const unsubscribe = auth.onAuthStateChanged((user) => {
    if (user) {
      fetchUser();
      fetchNotifications(user.uid);
    }
  });

  return () => unsubscribe();
}, []);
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
  const R = 6371;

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
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      setUserLatitude(lat);
      setUserLongitude(lng);

      const sorted = companies
        .filter(
          (company) =>
            company.latitude !== undefined &&
            company.longitude !== undefined
        )
        .map((company) => ({
          ...company,
          distance: calculateDistance(
            lat,
            lng,
            Number(company.latitude),
            Number(company.longitude)
          ),
        }))
        .sort((a, b) => a.distance - b.distance);

      console.log(sorted); // <-- check this in browser console

      setCompanies(sorted);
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

    setNotifications(list);
  } catch (error) {
    console.log(error);
  }
};
  return (
    <div className="min-h-screen bg-[#f8f1f4]">

      {/* Header */}

      <div className="bg-white shadow-sm px-10 py-6 flex justify-between items-center">

        <h1
          className="text-5xl font-bold text-[#8B1E4A]"
          style={{ fontFamily: "Playfair Display" }}
        >
          WEDORA
        </h1>

        <div className="flex gap-4">

          <button
            onClick={() => navigate("/user/my-bookings")}
            className="px-6 py-3 rounded-full border-2 border-[#c22970] text-[#c22970] font-semibold hover:bg-[#c22970] hover:text-white transition"
          >
            My Bookings
          </button>

          <button
            onClick={() => navigate("/")}
            className="bg-[#c22970] text-white px-6 py-3 rounded-full hover:bg-[#aa1f61] transition"
          >
            Logout
          </button>

        </div>

      </div>

      {/* Main */}

      <div className="max-w-7xl mx-auto p-10">

        <h2 className="text-4xl font-bold text-[#8B1E4A]">
  Welcome{userName ? `, ${userName}` : ""} 
</h2>

        <p className="text-gray-600 mt-2 text-lg">
          Find the perfect bridal service for your special day.
        </p>
        {notifications.length > 0 && (
  <div className="mt-6 space-y-3">
    {notifications.map((item) => (
      <div
        key={item.id}
        className={`p-4 rounded-2xl text-white font-semibold ${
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
      </div>
    ))}
  </div>
)}

        {/* Search */}

       <input
  type="text"
  placeholder="Search services..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  className="w-full mt-8 p-4 rounded-2xl border border-pink-200 outline-none"
/>
    <button
  onClick={findNearest}
  className="bg-[#c22970] text-white px-6 py-3 rounded-full hover:bg-[#a81d5e] transition"
>
  📍 Near Me
</button>

        {/* Categories */}

        <h3 className="text-2xl font-bold mt-10 mb-5 text-[#8B1E4A]">
          Categories
        </h3>

        <div className="flex flex-wrap gap-4">

          <button
            onClick={() => setSelectedCategory("")}
            className={`px-5 py-3 rounded-full shadow transition ${
              selectedCategory === ""
                ? "bg-[#c22970] text-white"
                : "bg-white hover:bg-[#c22970] hover:text-white"
            }`}
          >
            All
          </button>

          {categories.map((cat) => (

            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-3 rounded-full shadow transition ${
                selectedCategory === cat
                  ? "bg-[#c22970] text-white"
                  : "bg-white hover:bg-[#c22970] hover:text-white"
              }`}
            >
              {cat}
            </button>

          ))}

        </div>

        {/* Services */}

        <div className="mt-14">

          <h3 className="text-2xl font-bold text-[#8B1E4A] mb-6">
            Nearby Salons
          </h3>

          <div className="grid md:grid-cols-3 gap-8">

            {companies
  .filter((company) => {
    return (
      company.businessName
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      company.address
        ?.toLowerCase()
        .includes(search.toLowerCase())
    );
  })
  .map((company) => (
    <div
      key={company.id}
      onClick={() => navigate(`/company/${company.id}`)}
      className="bg-white rounded-3xl shadow-md p-8 cursor-pointer hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
    >
      <h2 className="text-4xl font-bold text-[#8B1E4A]">
        {company.businessName}
      </h2>

      <p className="mt-5 text-lg text-gray-600 leading-8">
        📍 {company.address}
      </p>

      <p className="mt-3 text-lg text-gray-600">
        📞 {company.phone}
      </p>

    {company.distance !== undefined && (
  <p className="mt-3 text-lg font-semibold text-[#8B1E4A]">
    📍 {company.distance.toFixed(1)} km away
  </p>
)}
      <button
        className="mt-8 w-full bg-[#c22970] text-white py-4 rounded-full text-xl font-semibold hover:bg-[#a81d5e] transition"
      >
        Explore Services →
      </button>
    </div>
  ))}

          </div>

        </div>

      </div>

    </div>
  );
}

export default UserDashboard;