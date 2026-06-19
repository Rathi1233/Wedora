import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  doc,
  getDoc,
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../../firebase/firebase";

function BookingPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [service, setService] = useState<any>(null);

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  useEffect(() => {
    fetchService();
  }, []);

  const fetchService = async () => {
    if (!id) return;

    try {
      const snap = await getDoc(doc(db, "services", id));

      if (snap.exists()) {
        setService({
          id: snap.id,
          ...snap.data(),
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleBooking = async () => {
    const user = auth.currentUser;

    if (!user) {
      alert("Please login first.");
      return;
    }

    if (!date || !time) {
      alert("Please select date and time.");
      return;
    }

    const advance = Math.round(service.price * 0.2);

    const platformFee = 99;

    try {
      await addDoc(collection(db, "bookings"), {
        serviceId: service.id,

        companyId: service.companyId,

        userId: user.uid,

        serviceName: service.serviceName,

        category: service.category,

        imageUrl: service.imageUrl,

        bookingDate: date,

        bookingTime: time,

        price: service.price,

        advancePaid: advance,

        platformFee: platformFee,

        status: "Pending",

        createdAt: serverTimestamp(),
      });

      alert("Booking Successful!");

      navigate("/user/my-bookings");
    } catch (error) {
      console.log(error);

      alert("Booking Failed");
    }
  };

  if (!service) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        Loading...
      </div>
    );
  }

  const advance = Math.round(service.price * 0.2);

  const platformFee = 99;

  const totalPay = advance + platformFee;

  const remaining = service.price - advance;

  return (
    <div className="min-h-screen bg-[#f8f1f4] p-8">

      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl p-8">

        <h1 className="text-5xl font-bold text-[#8B1E4A]">
          Book Service
        </h1>

        <p className="mt-2 text-gray-500 text-lg">
          {service.serviceName}
        </p>

        <div className="mt-8">

          <label className="font-semibold">
            Select Date
          </label>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border rounded-xl p-4 mt-2"
          />

        </div>

        <div className="mt-6">

          <label className="font-semibold">
            Select Time
          </label>

          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full border rounded-xl p-4 mt-2"
          />

        </div>

        <div className="mt-10 bg-pink-50 rounded-2xl p-6">

          <h2 className="text-2xl font-bold text-[#8B1E4A]">
            Payment Summary
          </h2>

          <div className="flex justify-between mt-6">
            <span>Service Price</span>
            <span>₹ {service.price}</span>
          </div>

          <div className="flex justify-between mt-3">
            <span>Advance (20%)</span>
            <span>₹ {advance}</span>
          </div>

          <div className="flex justify-between mt-3">
            <span>Platform Fee</span>
            <span>₹ {platformFee}</span>
          </div>

          <hr className="my-5" />

          <div className="flex justify-between text-xl font-bold">
            <span>Pay Now</span>
            <span>₹ {totalPay}</span>
          </div>

          <div className="flex justify-between mt-3 text-green-700">
            <span>Remaining at Salon</span>
            <span>₹ {remaining}</span>
          </div>

        </div>

        <button
          onClick={handleBooking}
          className="mt-10 w-full bg-[#c22970] text-white py-4 rounded-full text-xl font-semibold hover:bg-[#a81d5e] transition"
        >
          Proceed Payment
        </button>

      </div>

    </div>
  );
}

export default BookingPage;