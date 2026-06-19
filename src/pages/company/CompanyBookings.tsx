
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  collection,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "../../firebase/firebase";

function CompanyBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        fetchBookings(user.uid);
      } else {
        navigate("/login");
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchBookings = async (uid: string) => {
    try {
      const q = query(
        collection(db, "bookings"),
        where("companyId", "==", uid)
      );

      const snapshot = await getDocs(q);

      const list: any[] = [];

      snapshot.forEach((docItem) => {
        list.push({
          id: docItem.id,
          ...docItem.data(),
        });
      });

      setBookings(list);
    } catch (error) {
      console.log(error);
    }

    setLoading(false);
  };

  const updateStatus = async (
    bookingId: string,
    status: string
  ) => {
    try {
      await updateDoc(
        doc(db, "bookings", bookingId),
        {
          status,
        }
      );

      const user = auth.currentUser;

      if (user) {
        fetchBookings(user.uid);
      }

      alert(`Booking ${status} successfully!`);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f1f4] p-10">
      <div className="flex justify-between items-center">
        <h1
          className="text-5xl font-bold text-[#8B1E4A]"
          style={{ fontFamily: "Playfair Display" }}
        >
          Company Bookings
        </h1>

        <button
          onClick={() => navigate("/company/dashboard")}
          className="bg-[#c22970] text-white px-6 py-3 rounded-full hover:bg-[#a81d5e] transition"
        >
          Back
        </button>
      </div>

      {loading ? (
        <p className="mt-10 text-xl">Loading...</p>
      ) : bookings.length === 0 ? (
        <p className="mt-10 text-xl">
          No bookings received.
        </p>
      ) : (
        <div className="grid md:grid-cols-2 gap-8 mt-10">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-3xl shadow-lg overflow-hidden"
            >
              <img
                src={booking.imageUrl}
                alt={booking.serviceName}
                className="w-full h-56 object-cover"
              />

              <div className="p-6">
                <h2 className="text-3xl font-bold text-[#8B1E4A]">
                  {booking.serviceName}
                </h2>

                <p className="mt-4 text-lg">
                  📅 {booking.bookingDate}
                </p>

                <p className="mt-2 text-lg">
                  🕒 {booking.bookingTime}
                </p>

                <p className="mt-2 text-lg">
                  💰 ₹ {booking.price}
                </p>

                <div className="mt-5">
                  <span
                    className={`px-5 py-2 rounded-full text-white font-semibold ${
                      booking.status === "Pending"
                        ? "bg-yellow-500"
                        : booking.status === "Accepted"
                        ? "bg-[#c22970]"
                        : "bg-gray-500"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
{booking.status === "Pending" && (
  <div className="flex gap-4 mt-6">
    <button
      onClick={() =>
        updateStatus(booking.id, "Accepted")
      }
      className="flex-1 bg-[#c22970] text-white py-3 rounded-xl font-semibold hover:bg-[#a81d5e] transition"
    >
      Accept
    </button>

    <button
      onClick={() =>
        updateStatus(booking.id, "Rejected")
      }
      className="flex-1 border-2 border-[#c22970] text-[#c22970] py-3 rounded-xl font-semibold hover:bg-pink-50 transition"
    >
      Reject
    </button>
  </div>
)}

{booking.status === "Accepted" &&
  new Date(booking.bookingDate) <= new Date() && (
    <div className="mt-6">
      <button
        onClick={() =>
          updateStatus(booking.id, "Completed")
        }
        className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
      >
        Mark as Completed
      </button>
    </div>
)}
 </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CompanyBookings;