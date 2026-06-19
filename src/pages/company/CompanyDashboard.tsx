
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../../firebase/firebase";

import {
  FiPlus,
  FiGrid,
  FiEdit2,
  FiCalendar,
  FiMapPin,
  FiTag,
} from "react-icons/fi";

function CompanyDashboard() {
  const navigate = useNavigate();

  const [company, setCompany] = useState<any>(null);

  useEffect(() => {
    const fetchCompany = async () => {
      const user = auth.currentUser;

      if (!user) {
        navigate("/login");
        return;
      }

      try {
        const snap = await getDoc(doc(db, "companies", user.uid));

        if (snap.exists()) {
          setCompany(snap.data());
        }
      } catch (err) {
        console.log(err);
      }
    };

    fetchCompany();
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#f8f1f4] px-12 py-10">

      {/* Header */}

      <div className="flex justify-between items-center">

        <div>

          <h1
            className="text-5xl font-bold text-[#8B1E4A]"
            style={{ fontFamily: "Playfair Display" }}
          >
            WEDORA
          </h1>

          <p className="text-gray-600 mt-2 text-xl">
            Company Dashboard
          </p>

        </div>

        <button
          onClick={handleLogout}
          className="px-8 py-3 rounded-full bg-[#c22970] text-white hover:bg-[#aa1f61] transition-all duration-300"
        >
          Logout
        </button>

      </div>

      {/* Welcome Card */}

      <div className="bg-white rounded-3xl shadow-md mt-10 p-10">

        <h2 className="text-4xl font-bold text-[#8B1E4A]">
          Welcome back,
          <span className="ml-2">
            {company?.businessName || "Company"}
          </span>
        </h2>

        <p className="mt-3 text-xl text-gray-600">
          Manage your services and bookings from here.
        </p>

        {/* Info Pills */}

        <div className="flex flex-wrap gap-5 mt-8">

          <div className="flex items-center gap-3 bg-[#fff4fa] px-5 py-3 rounded-full">

            <FiTag className="text-[#c22970]" />

            <span className="font-medium text-[#8B1E4A]">
              {company?.category || "Category"}
            </span>

          </div>

          <div className="flex items-center gap-3 bg-[#fff4fa] px-5 py-3 rounded-full max-w-full">

            <FiMapPin className="text-[#c22970]" />

            <span className="font-medium text-[#8B1E4A] truncate">
              {company?.address || "Location"}
            </span>

          </div>

        </div>
        
      </div>
      
<hr className="my-8 border-pink-300" />
      {/* Action Cards */}

      <div className="grid md:grid-cols-2 gap-8 mt-10">

        <div
          onClick={() => navigate("/company/add-service")}
          className="bg-white rounded-3xl shadow-md p-8 cursor-pointer hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
        >

          <FiPlus className="text-4xl text-[#c22970]" />

          <h2 className="mt-5 text-3xl font-bold text-[#8B1E4A]">
            Add Service
          </h2>

          <p className="mt-3 text-gray-600">
            Create and publish a new bridal service.
          </p>

        </div>

        <div
          onClick={() => navigate("/company/view-services")}
          className="bg-white rounded-3xl shadow-md p-8 cursor-pointer hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
        >

          <FiGrid className="text-4xl text-[#c22970]" />

          <h2 className="mt-5 text-3xl font-bold text-[#8B1E4A]">
            View Services
          </h2>

          <p className="mt-3 text-gray-600">
            Manage your existing service listings.
          </p>

        </div>

        <div
          onClick={() => navigate("/company/edit-profile")}
          className="bg-white rounded-3xl shadow-md p-8 cursor-pointer hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
        >

          <FiEdit2 className="text-4xl text-[#c22970]" />

          <h2 className="mt-5 text-3xl font-bold text-[#8B1E4A]">
            Edit Profile
          </h2>

          <p className="mt-3 text-gray-600">
            Update your business details and photos.
          </p>

        </div>

        <div
          onClick={() => navigate("/company/bookings")}
          className="bg-white rounded-3xl shadow-md p-8 cursor-pointer hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
        >

          <FiCalendar className="text-4xl text-[#c22970]" />

          <h2 className="mt-5 text-3xl font-bold text-[#8B1E4A]">
            Bookings
          </h2>

          <p className="mt-3 text-gray-600">
            View and manage customer appointments.
          </p>

        </div>

      </div>

    </div>
  );
}

export default CompanyDashboard;
