
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  addDoc,
  collection,
  serverTimestamp,
  getDoc,
  doc,
} from "firebase/firestore";

import { auth, db } from "../../firebase/firebase";

function AddService() {
  const navigate = useNavigate();

  const [serviceName, setServiceName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [selectedImage, setSelectedImage] =
    useState<File | null>(null);

  // -----------------------------
  // Upload image to Cloudinary
  // -----------------------------

  const uploadToCloudinary = async (
    file: File
  ): Promise<string> => {
    const formData = new FormData();

    formData.append("file", file);

    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    if (!uploadPreset) {
      throw new Error("Image uploads are not configured. Add VITE_CLOUDINARY_UPLOAD_PRESET to your environment.");
    }
    formData.append("upload_preset", uploadPreset);

    const response = await fetch(
      "https://api.cloudinary.com/v1_1/dtatpd4a3/image/upload",
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message ||
          "Image upload failed."
      );
    }

    return data.secure_url;
  };

  // -----------------------------
  // Save Service
  // -----------------------------

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    try {
      const user = auth.currentUser;

      if (!user) {
        alert("Please login again.");
        return;
      }

      if (price.trim() === "" || !Number.isFinite(Number(price)) || Number(price) < 0) {
        alert("Please enter a valid non-negative service price.");
        return;
      }

      if (imageUrl && !/^https?:\\/\\//i.test(imageUrl)) {
        alert("Please enter a valid image URL.");
        return;
      }

      if (!imageUrl && !selectedImage) {
        alert(
          "Please provide an image URL or upload an image."
        );
        return;
      }

      let finalImage = imageUrl;

      if (selectedImage) {
        finalImage =
          await uploadToCloudinary(
            selectedImage
          );
      }
      const companySnap = await getDoc(
  doc(db, "companies", user.uid)
);

let latitude = null;
let longitude = null;

if (companySnap.exists()) {
  const companyData: any = companySnap.data();

  latitude = companyData.latitude || null;
  longitude = companyData.longitude || null;
}

      await addDoc(
  collection(db, "services"),
  {
    companyId: user.uid,

    serviceName,

    category,

    price: Number(price),

    duration,

    description,

    imageUrl: finalImage,

    latitude,

    longitude,

    createdAt: serverTimestamp(),
  }
);
      alert(
        "Service Added Successfully!"
      );

      navigate(
        "/company/dashboard"
      );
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
          Add Service
        </h1>

        <p className="text-center text-gray-500 mt-3">
          Create a new bridal service.
        </p>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 mt-10"
        >

          <input
            type="text"
            placeholder="Service Name"
            value={serviceName}
            onChange={(e) =>
              setServiceName(e.target.value)
            }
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
            placeholder="Price (₹)"
            value={price}
            onChange={(e) =>
              setPrice(e.target.value)
            }
            className="w-full border rounded-xl p-4"
            required
          />

          <input
            type="text"
            placeholder="Duration (Example: 3 Hours)"
            value={duration}
            onChange={(e) =>
              setDuration(e.target.value)
            }
            className="w-full border rounded-xl p-4"
            required
          />

          <textarea
            rows={5}
            placeholder="Description"
            value={description}
            onChange={(e) =>
              setDescription(
                e.target.value
              )
            }
            className="w-full border rounded-xl p-4"
          />

          {/* Image URL */}

          <input
            type="text"
            placeholder="Paste Image URL (Optional)"
            value={imageUrl}
            onChange={(e) =>
              setImageUrl(
                e.target.value
              )
            }
            className="w-full border rounded-xl p-4"
          />

          <div className="text-center text-gray-500 font-medium">
            OR
          </div>

          {/* Upload Image */}

          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              if (
                e.target.files &&
                e.target.files[0]
              ) {
                setSelectedImage(
                  e.target.files[0]
                );
              }
            }}
            className="w-full border rounded-xl p-3"
          />

          {selectedImage && (
            <p className="text-green-600 text-sm">
              Selected:{" "}
              {selectedImage.name}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-[#c22970] text-white py-4 rounded-full text-xl hover:bg-[#aa1f61] transition-all duration-300"
          >
            Save Service
          </button>

        </form>

      </div>

    </div>
  );
}

export default AddService;

