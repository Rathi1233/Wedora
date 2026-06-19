import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  collection,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { auth, db } from "../../firebase/firebase";

function MyBookings() {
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
        where("userId", "==", uid)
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
  const handleDelete = async (id: string) => {
  const ok = window.confirm("Cancel this booking?");

  if (!ok) return;

  await deleteDoc(doc(db, "bookings", id));

  const user = auth.currentUser;

  if (user) {
    fetchBookings(user.uid);
  }
};

  return (
    <div className="min-h-screen bg-[#f8f1f4] p-10">

      <div className="flex justify-between items-center">

        <h1
          className="text-5xl font-bold text-[#8B1E4A]"
          style={{ fontFamily: "Playfair Display" }}
        >
          My Bookings
        </h1>

        <button
          onClick={() => navigate("/user/dashboard")}
          className="bg-[#c22970] text-white px-6 py-3 rounded-full"
        >
          Back
        </button>

      </div>

      {loading ? (

        <p className="mt-10">Loading...</p>

      ) : bookings.length === 0 ? (

        <p className="mt-10 text-xl">
          No bookings yet.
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
                className="w-full h-52 object-cover"
              />

              <div className="p-6">
  <h2 className="text-3xl font-bold text-[#8B1E4A]">
    {booking.serviceName}
  </h2>

  <p className="mt-3">
    📅 {booking.bookingDate}
  </p>

  <p className="mt-2">
    🕒 {booking.bookingTime}
  </p>

  <p className="mt-2">
    💰 ₹ {booking.price}
  </p>

  <div className="mt-5">
    <span
      className={`px-4 py-2 rounded-full text-white ${
        booking.status === "Pending"
          ? "bg-yellow-500"
          : booking.status === "Accepted"
          ? "bg-green-600"
          : booking.status === "Completed"
          ? "bg-blue-600"
          : "bg-red-500"
      }`}
    >
      {booking.status}
    </span>

    {booking.status === "Completed" && (
      <button
        onClick={() => navigate(`/review/${booking.id}`)}
        className="mt-5 w-full bg-yellow-500 text-white py-3 rounded-xl font-semibold hover:bg-yellow-600 transition"
      >
        ⭐ Leave Review
      </button>
    )}

    {booking.status === "Pending" && (
      <button
        onClick={() => handleDelete(booking.id)}
        className="mt-5 w-full bg-[#c22970] text-white py-3 rounded-xl hover:bg-[#a81d5e] transition"
      >
        Cancel Booking
      </button>
    )}
  </div>
</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;