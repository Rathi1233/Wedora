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

function ViewServices() {
  const navigate = useNavigate();

  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const unsubscribe = auth.onAuthStateChanged((user) => {
    if (user) {
      fetchServices(user.uid);
    } else {
      navigate("/login");
    }
  });

  return () => unsubscribe();
}, []);

  const fetchServices = async (uid: string) => {
  try {
    console.log("Current user UID:", uid);

    const q = query(
      collection(db, "services"),
      where("companyId", "==", uid)
    );

      const snapshot = await getDocs(q);
      console.log("Number of services:", snapshot.size);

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

    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm(
      "Delete this service?"
    );

    if (!confirmDelete) return;

   await deleteDoc(doc(db, "services", id));

const user = auth.currentUser;

if (user) {
  fetchServices(user.uid);
}
  };

  return (
    <div className="min-h-screen bg-[#f8f1f4] p-10">

      <div className="flex justify-between items-center">

        <h1
          className="text-5xl font-bold text-[#8B1E4A]"
          style={{ fontFamily: "Playfair Display" }}
        >
          My Services
        </h1>

        <button
          onClick={() => navigate("/company/dashboard")}
          className="bg-[#c22970] text-white px-6 py-3 rounded-full"
        >
          Back
        </button>

      </div>

      {loading ? (
        <p className="mt-10 text-xl">
          Loading...
        </p>
      ) : services.length === 0 ? (
        <p className="mt-10 text-xl">
          No services found.
        </p>
      ) : (
        <div className="grid md:grid-cols-2 gap-8 mt-10">

          {services.map((service) => (

            <div
              key={service.id}
              className="bg-white rounded-3xl shadow-md overflow-hidden flex flex-col"
            >

                <div className="overflow-hidden rounded-t-[24px]">
  <img
    src={service.imageUrl}
    alt={service.serviceName}
    className="w-full h-48 object-cover transition-transform duration-500 hover:scale-105"
  />
</div>

              <div className="p-6">

                <h2 className="text-3xl font-bold text-[#8B1E4A]">
                  {service.serviceName}
                </h2>

               <span className="inline-block mt-3 px-3 py-1 bg-pink-100 text-[#8B1E4A] rounded-full text-sm font-medium">
  {service.category}
</span>
                <p className="mt-2 text-xl font-semibold">
                  ₹ {service.price}
                </p>

                <p className="mt-2">
                  {service.duration}
                </p>

                <p className="mt-4 text-gray-700">
                  {service.description}
                </p>

                <div className="flex gap-4 mt-8">

  <button
  onClick={() => navigate(`/company/edit-service/${service.id}`)}
  className="flex-1 border-2 border-[#c22970] text-[#c22970] py-3 rounded-2xl font-semibold"
>
  Edit
</button>

  <button
    onClick={() => handleDelete(service.id)}
    className="flex-1 py-3 rounded-xl bg-[#c22970] text-white font-semibold hover:bg-[#a81d5e] transition"
  >
    Delete
  </button>

</div>
              </div>

            </div>

          ))}

        </div>
      )}

    </div>
  );
}

export default ViewServices;