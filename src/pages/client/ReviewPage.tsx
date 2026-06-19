import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../../firebase/firebase";

function ReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState<any>(null);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");

  useEffect(() => {
    fetchBooking();
  }, []);

  const fetchBooking = async () => {
    if (!id) return;

    const snap = await getDoc(doc(db, "bookings", id));

    if (snap.exists()) {
      setBooking({
        id: snap.id,
        ...snap.data(),
      });
    }
  };

  const submitReview = async () => {
    if (!booking) return;

    await setDoc(doc(db, "reviews", booking.id), {
      bookingId: booking.id,
      serviceId: booking.serviceId,
      companyId: booking.companyId,
      userId: booking.userId,
      serviceName: booking.serviceName,
      rating,
      review,
      createdAt: serverTimestamp(),
    });

    alert("Review submitted successfully!");

    navigate("/user/my-bookings");
  };

  if (!booking) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f1f4] p-10">

      <h1
        className="text-5xl font-bold text-[#8B1E4A]"
        style={{ fontFamily: "Playfair Display" }}
      >
        Leave Review
      </h1>

      <div className="bg-white rounded-3xl shadow-lg p-8 mt-8 max-w-2xl">

        <img
          src={booking.imageUrl}
          className="w-full h-64 object-cover rounded-2xl"
        />

        <h2 className="text-3xl font-bold mt-6 text-[#8B1E4A]">
          {booking.serviceName}
        </h2>

        <p className="mt-6 font-semibold">
          Rating
        </p>

        <select
          value={rating}
          onChange={(e) =>
            setRating(Number(e.target.value))
          }
          className="mt-2 w-full p-3 rounded-xl border"
        >
          <option value={5}>⭐⭐⭐⭐⭐ 5</option>
          <option value={4}>⭐⭐⭐⭐ 4</option>
          <option value={3}>⭐⭐⭐ 3</option>
          <option value={2}>⭐⭐ 2</option>
          <option value={1}>⭐ 1</option>
        </select>

        <p className="mt-6 font-semibold">
          Review
        </p>

        <textarea
          value={review}
          onChange={(e) => setReview(e.target.value)}
          rows={5}
          className="mt-2 w-full border rounded-xl p-4"
          placeholder="Share your experience..."
        />

        <button
          onClick={submitReview}
          className="mt-8 w-full bg-[#c22970] text-white py-4 rounded-xl font-semibold hover:bg-[#a81d5e]"
        >
          Submit Review
        </button>

      </div>
    </div>
  );
}

export default ReviewPage;