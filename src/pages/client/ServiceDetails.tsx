import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase/firebase";

function ServiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [service, setService] = useState<any>(null);

  useEffect(() => {
    fetchService();
  }, []);

  const fetchService = async () => {
    if (!id) return;

    try {
      const docRef = doc(db, "services", id);
      const snapshot = await getDoc(docRef);

      if (snapshot.exists()) {
        setService(snapshot.data());
      }
    } catch (error) {
      console.log(error);
    }
  };

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f1f4]">
        <h1 className="text-3xl font-semibold text-[#8B1E4A]">
          Loading...
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f1f4] p-6 md:p-10">
      {/* Back Button */}

      <button
        onClick={() => navigate(-1)}
        className="mb-8 bg-[#c22970] text-white px-6 py-3 rounded-full hover:bg-[#a81d5e] transition"
      >
        ← Back
      </button>

      {/* Main Card */}

      <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden">

        <div className="grid md:grid-cols-2">

          {/* Left Image */}

          <div>
            <img
              src={service.imageUrl}
              alt={service.serviceName}
              className="w-full h-full min-h-[450px] object-cover"
            />
          </div>

          {/* Right Content */}

          <div className="p-10 flex flex-col justify-center">

            <h1 className="text-4xl md:text-5xl font-bold text-[#8B1E4A]">
              {service.serviceName}
            </h1>

            {/* Category */}

            <span className="inline-block w-fit mt-5 px-4 py-2 rounded-full bg-pink-100 text-[#8B1E4A] font-medium">
              {service.category}
            </span>

            {/* Dummy Rating */}

            <p className="mt-5 text-lg font-medium text-yellow-500">
              ⭐ 4.8 (120 Reviews)
            </p>

            {/* Dummy Salon */}

            <p className="mt-2 text-lg text-gray-700">
              🏢 Premium Bridal Partner
            </p>

            {/* Price & Duration */}

            <div className="flex items-center gap-10 mt-8">

              <h2 className="text-4xl font-bold">
                ₹ {service.price}
              </h2>

              <p className="text-lg text-gray-600">
                ⏱️ {service.duration}
              </p>

            </div>

            {/* Description */}

            <h2 className="mt-10 text-2xl font-semibold text-[#8B1E4A]">
              Description
            </h2>

            <p className="mt-4 text-gray-700 leading-8 text-lg">
              {service.description}
            </p>

            {/* Book */}

           <button
  onClick={() => navigate(`/booking/${id}`)}
  className="mt-12 w-full bg-[#c22970] text-white py-4 rounded-full text-xl font-semibold hover:bg-[#a81d5e] transition"
>
  Book Now
</button>

          </div>

        </div>

      </div>

    </div>
  );
}

export default ServiceDetails;