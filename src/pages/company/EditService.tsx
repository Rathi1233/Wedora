import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  doc,
  getDoc,
  updateDoc,
} from "firebase/firestore";

import { db } from "../../firebase/firebase";

function EditService() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [serviceName, setServiceName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    fetchService();
  }, []);

  const fetchService = async () => {
    if (!id) return;

    try {
      const docRef = doc(db, "services", id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data: any = docSnap.data();

        setServiceName(data.serviceName || "");
        setCategory(data.category || "");
        setPrice(data.price?.toString() || "");
        setDuration(data.duration || "");
        setDescription(data.description || "");
        setImageUrl(data.imageUrl || "");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleUpdate = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!id) return;

    try {
      await updateDoc(doc(db, "services", id), {
        serviceName,
        category,
        price: Number(price),
        duration,
        description,
        imageUrl,
      });

      alert("Service Updated Successfully!");

      navigate("/company/view-services");
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f1f4] flex justify-center items-center p-10">

      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-lg p-10">

        <h1
          className="text-5xl font-bold text-[#8B1E4A] text-center"
          style={{ fontFamily: "Playfair Display" }}
        >
          Edit Service
        </h1>

        <p className="text-center text-gray-500 mt-3">
          Update your bridal service.
        </p>

        <form
          onSubmit={handleUpdate}
          className="space-y-5 mt-10"
        >

          <input
            type="text"
            value={serviceName}
            onChange={(e) =>
              setServiceName(e.target.value)
            }
            placeholder="Service Name"
            className="w-full border rounded-xl p-4"
            required
          />

          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value)
            }
            className="w-full border rounded-xl p-4"
            required
          >
            <option value="">
              Select Category
            </option>

            <option>
              Bridal Makeup
            </option>

            <option>
              Party Makeup
            </option>

            <option>
              Hair Styling
            </option>

            <option>
              Mehendi
            </option>

            <option>
              Nail Art
            </option>

            <option>
              Saree Draping
            </option>

            <option>
              Photography
            </option>

          </select>

          <input
            type="number"
            value={price}
            onChange={(e) =>
              setPrice(e.target.value)
            }
            placeholder="Price"
            className="w-full border rounded-xl p-4"
            required
          />

          <input
            type="text"
            value={duration}
            onChange={(e) =>
              setDuration(e.target.value)
            }
            placeholder="Duration"
            className="w-full border rounded-xl p-4"
            required
          />

          <textarea
            rows={5}
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
            placeholder="Description"
            className="w-full border rounded-xl p-4"
          />

          <input
            type="text"
            value={imageUrl}
            onChange={(e) =>
              setImageUrl(e.target.value)
            }
            placeholder="Image URL"
            className="w-full border rounded-xl p-4"
          />

          {imageUrl && (
            <img
              src={imageUrl}
              alt="Preview"
              className="w-full h-64 object-cover rounded-2xl"
            />
          )}

          <button
            type="submit"
            className="w-full bg-[#c22970] text-white py-4 rounded-full text-xl hover:bg-[#aa1f61] transition"
          >
            Update Service
          </button>

        </form>

      </div>

    </div>
  );
}

export default EditService;