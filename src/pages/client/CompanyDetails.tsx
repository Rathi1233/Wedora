import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  doc,
  getDoc,
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "../../firebase/firebase";

function CompanyDetails() {
  const { id } = useParams();

  const navigate = useNavigate();

  const [company, setCompany] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);

  useEffect(() => {
   if (id) {
  fetchCompany();
  fetchServices();
  fetchReviews();
}
  }, [id]);

  const fetchCompany = async () => {
    try {
      const snap = await getDoc(
        doc(db, "companies", id!)
      );

      if (snap.exists()) {
        setCompany(snap.data());
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchServices = async () => {
    try {
      const q = query(
        collection(db, "services"),
        where("companyId", "==", id)
      );

      const snapshot = await getDocs(q);

      const list: any[] = [];

      snapshot.forEach((docItem) => {
        list.push({
          id: docItem.id,
          ...docItem.data(),
        });
      });

      setServices(list);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchReviews = async () => {
  try {
    const q = query(
      collection(db, "reviews"),
      where("companyId", "==", id)
    );

    const snapshot = await getDocs(q);

    const list: any[] = [];

    snapshot.forEach((docItem) => {
      list.push(docItem.data());
    });

    setReviews(list);
  } catch (error) {
    console.log(error);
  }
};
const averageRating =
  reviews.length > 0
    ? (
        reviews.reduce(
          (sum, review) => sum + review.rating,
          0
        ) / reviews.length
      ).toFixed(1)
    : "No ratings";

  if (!company) {
    return (
      <div className="min-h-screen flex justify-center items-center text-2xl">
        Loading...
      </div>
    );
  }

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

        <button
          onClick={() => navigate(-1)}
          className="bg-[#c22970] text-white px-6 py-3 rounded-full hover:bg-[#a81d5e]"
        >
          Back
        </button>

      </div>

      <div className="max-w-7xl mx-auto p-10">

        {/* Salon Details */}

        <div className="bg-white rounded-3xl shadow-lg p-8">

          <h1 className="text-5xl font-bold text-[#8B1E4A]">
            {company.businessName}
          </h1>

          <p className="mt-6 text-xl text-gray-600">
            📍 {company.address}
          </p>

          <p className="mt-3 text-xl text-gray-600">
            📞 {company.phone}
          </p>
          {company.distance !== undefined && (
  <p className="mt-3 text-lg font-semibold text-[#8B1E4A]">
    📍 {company.distance.toFixed(1)} km away
  </p>
)}

          <div className="mt-6">
  <h2 className="text-2xl font-bold text-[#8B1E4A]">
    ⭐ {averageRating}
  </h2>

  <p className="text-gray-500">
    {reviews.length} Reviews
  </p>
</div>

        </div>

        {/* Services */}

        <h2 className="text-4xl font-bold text-[#8B1E4A] mt-12 mb-8">
          Services
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
  {services.map((service) => (
    <div
      key={service.id}
      className="bg-white rounded-3xl shadow-md overflow-hidden hover:shadow-xl transition"
    >
      <img
        src={service.imageUrl}
        alt={service.serviceName}
        className="w-full h-56 object-cover"
      />

      <div className="p-6">
        <h2 className="text-3xl font-bold text-[#8B1E4A]">
          {service.serviceName}
        </h2>

        <p className="text-gray-500 mt-3">
          {service.category}
        </p>

        <p className="text-gray-600 mt-3">
          ⏳ {service.duration}
        </p>

        <p className="text-gray-600 mt-3">
          {service.description}
        </p>

        <p className="text-2xl font-bold mt-4">
          ₹ {service.price}
        </p>

        <button
          onClick={() => navigate(`/booking/${service.id}`)}
          className="mt-6 w-full bg-[#c22970] text-white py-3 rounded-full hover:bg-[#a81d5e]"
        >
          Book Now
        </button>
      </div>
    </div>
  ))}
</div>

{/* Customer Reviews */}

<h2 className="text-4xl font-bold text-[#8B1E4A] mt-14 mb-6">
  Customer Reviews
</h2>

<div className="space-y-6">
  {reviews.length === 0 ? (
    <p className="text-gray-500">No reviews yet.</p>
  ) : (
    reviews.map((review, index) => (
      <div
        key={index}
        className="bg-white p-6 rounded-3xl shadow-lg"
      >
        <h3 className="text-xl font-bold text-[#8B1E4A]">
          ⭐ {review.rating}/5
        </h3>

        <p className="text-pink-700 font-semibold mt-2">
          {review.serviceName}
        </p>

        <p className="mt-2 text-gray-700">
          {review.review}
        </p>
      </div>
    ))
  )}
</div>

</div>

</div>
);
}

export default CompanyDetails;