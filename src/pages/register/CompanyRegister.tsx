import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { auth, db } from "../../firebase/firebase";

import {
  doc,
  setDoc,
} from "firebase/firestore";

import { createUserWithEmailAndPassword } from "firebase/auth";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
} from "react-leaflet";

import L from "leaflet";
import { useMap } from "react-leaflet";


function ChangeMapView({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}) {
  const map = useMap();

  useEffect(() => {
    map.setView([latitude, longitude], 15);
  }, [latitude, longitude, map]);

  return null;
}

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

function CompanyRegister() {
  const navigate = useNavigate();

  const [businessName, setBusinessName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [category, setCategory] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // Default Chennai
  const [latitude, setLatitude] = useState(13.0827);
  const [longitude, setLongitude] = useState(80.2707);
  const [email, setEmail] = useState("");
  
const [password, setPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");

 const searchLocation = async () => {
  if (!address.trim()) return;

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        address
      )}`
    );

    const data = await response.json();

    if (data.length > 0) {
      setLatitude(parseFloat(data[0].lat));
      setLongitude(parseFloat(data[0].lon));
    } else {
      alert("Location not found");
    }
  } catch (error) {
    console.log(error);
  }
};

 const handleRegister = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    if (
      !businessName ||
      !ownerName ||
      !email ||
      !phone ||
      !category ||
      !address ||
      !password ||
      !confirmPassword
    ) {
      alert("Please fill all fields.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    const userCredential =
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

    const user = userCredential.user;

    await setDoc(doc(db, "companies", user.uid), {
      uid: user.uid,
      businessName,
      ownerName,
      email,
      phone,
      category,
      address,
      latitude,
      longitude,
      role: "company",
      createdAt: new Date(),
    });

    // Public marketplace profile: do not copy email, owner name, or private account data.
    await setDoc(doc(db, "publicCompanies", user.uid), {
      businessName,
      category,
      address,
      latitude,
      longitude,
      updatedAt: new Date(),
    });

    alert("Company Registered Successfully!");

    navigate("/login");
  } catch (error: any) {
    alert(error.message);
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
          Company Register
        </h1>

        <p className="text-center text-gray-500 mt-3">
          Join Wedora and showcase your services.
        </p>

       <form
  onSubmit={handleRegister}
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
  type="email"
  placeholder="Business Email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  className="w-full border rounded-xl p-4"
/>
            <input
  type="password"
  placeholder="Password"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  className="w-full border rounded-xl p-4"
/>

<input
  type="password"
  placeholder="Confirm Password"
  value={confirmPassword}
  onChange={(e) => setConfirmPassword(e.target.value)}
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
          
<button
  type="button"
  onClick={searchLocation}
  className="mt-3 bg-blue-600 text-white px-5 py-2 rounded-lg"
>
  Search Location
</button>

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

    <ChangeMapView
      latitude={latitude}
      longitude={longitude}
    />

    <LocationMarker
      latitude={latitude}
      longitude={longitude}
      setLatitude={setLatitude}
      setLongitude={setLongitude}
    />
  </MapContainer>

  <p className="mt-3 text-gray-500 text-sm">
    Click anywhere on the map or use Search Location to update your salon location.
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
  Register
</button>

</form>

</div>

</div>
);
}

export default CompanyRegister;