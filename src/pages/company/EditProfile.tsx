import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { auth, db } from "../../firebase/firebase";

import {
  doc,
  getDoc,
  updateDoc,
  setDoc,
} from "firebase/firestore";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
} from "react-leaflet";

import L from "leaflet";

// Fix default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function LocationMarker({
  latitude,
  longitude,
  setLatitude,
  setLongitude,
}: any) {
  const [position, setPosition] = useState({
    lat: latitude,
    lng: longitude,
  });

  useEffect(() => {
    setPosition({
      lat: latitude,
      lng: longitude,
    });
  }, [latitude, longitude]);

  useMapEvents({
    click(e) {
      setPosition(e.latlng);

      setLatitude(e.latlng.lat);

      setLongitude(e.latlng.lng);
    },
  });

  return <Marker position={position} />;
}

function EditProfile() {
  const navigate = useNavigate();

  const [businessName, setBusinessName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [category, setCategory] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // Default Chennai
  const [latitude, setLatitude] = useState(13.0827);
  const [longitude, setLongitude] = useState(80.2707);

  useEffect(() => {
    fetchCompany();
  }, []);

  const fetchCompany = async () => {
    try {
      const user = auth.currentUser;

      if (!user) return;

      const snap = await getDoc(
        doc(db, "companies", user.uid)
      );

      if (snap.exists()) {
        const data: any = snap.data();

        setBusinessName(data.businessName || "");
        setOwnerName(data.ownerName || "");
        setCategory(data.category || "");
        setPhone(data.phone || "");
        setAddress(data.address || "");

        if (data.latitude) {
          setLatitude(data.latitude);
        }

        if (data.longitude) {
          setLongitude(data.longitude);
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleSave = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    try {
      const user = auth.currentUser;

      if (!user) return;

      await updateDoc(
        doc(db, "companies", user.uid),
        {
          businessName,
          ownerName,
          category,
          phone,
          address,
          latitude,
          longitude,
        }
      );

      // Keep the public marketplace profile in sync without exposing private fields.
      await setDoc(
        doc(db, "publicCompanies", user.uid),
        {
          businessName,
          category,
          address,
          latitude,
          longitude,
          updatedAt: new Date(),
        },
        { merge: true }
      );

      alert("Profile Updated Successfully!");

      navigate("/company/dashboard");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f1f4] flex justify-center items-center p-10">

      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-lg p-10">

        <h1
          className="text-5xl font-bold text-[#8B1E4A] text-center"
          style={{
            fontFamily: "Playfair Display",
          }}
        >
          Edit Profile
        </h1>

        <p className="text-center text-gray-500 mt-3">
          Update your business information.
        </p>

        <form
          onSubmit={handleSave}
          className="space-y-6 mt-10"
        >

          <input
            type="text"
            placeholder="Business Name"
            value={businessName}
            onChange={(e) =>
              setBusinessName(e.target.value)
            }
            className="w-full border rounded-xl p-4"
          />

          <input
            type="text"
            placeholder="Owner Name"
            value={ownerName}
            onChange={(e) =>
              setOwnerName(e.target.value)
            }
            className="w-full border rounded-xl p-4"
          />

          <input
            type="text"
            placeholder="Category"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value)
            }
            className="w-full border rounded-xl p-4"
          />

          <input
            type="text"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value)
            }
            className="w-full border rounded-xl p-4"
          />

          <textarea
            rows={4}
            placeholder="Address"
            value={address}
            onChange={(e) =>
              setAddress(e.target.value)
            }
            className="w-full border rounded-xl p-4"
          />

          <div>

            <h3 className="text-xl font-bold text-[#8B1E4A] mb-3">
              Select Business Location
            </h3>

            <MapContainer
              center={[latitude, longitude]}
              zoom={14}
              style={{
                width: "100%",
                height: "400px",
                borderRadius: "20px",
              }}
            >

              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <LocationMarker
                latitude={latitude}
                longitude={longitude}
                setLatitude={setLatitude}
                setLongitude={setLongitude}
              />

            </MapContainer>

            <p className="mt-3 text-gray-500 text-sm">
              Click anywhere on the map to
              update your salon location.
            </p>

            <div className="mt-3 text-sm text-[#8B1E4A] font-medium">
              Latitude: {latitude.toFixed(6)}
              <br />
              Longitude: {longitude.toFixed(6)}
            </div>

          </div>

          <button
            type="submit"
            className="w-full bg-[#c22970] text-white py-4 rounded-full text-xl hover:bg-[#aa1f61] transition"
          >
            Save Changes
          </button>

        </form>

      </div>

    </div>
  );
}

export default EditProfile;