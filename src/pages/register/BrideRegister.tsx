
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebase/firebase";

function BrideRegister() {
  const navigate = useNavigate();

  // Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("");
  

  // Register Function
  const handleRegister = async () => {
    try {
      if (
        !name ||
        !email ||
        !phone ||
        !dob ||
        !city ||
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

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name,
        email,
        phone,
        dob,
        city,
        role,
        createdAt: new Date(),
      });

      alert("Registration Successful!");

      navigate("/login");
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f1f4] flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-2xl bg-white rounded-[35px] shadow-xl p-12">

        {/* Title */}
        <h1
          className="text-5xl font-bold text-center text-[#8B1E4A]"
          style={{ fontFamily: "Playfair Display" }}
        >
          Bride / Groom Register
        </h1>

        <p className="text-center text-[#9d7486] italic mt-3">
          Create your Wedora account
        </p>

        {/* Form */}
        <div className="mt-10 space-y-6">

          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-pink-300 rounded-xl px-5 py-4 outline-none focus:border-[#c22970]"
          />

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-pink-300 rounded-xl px-5 py-4 outline-none focus:border-[#c22970]"
          />

          <input
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-pink-300 rounded-xl px-5 py-4 outline-none focus:border-[#c22970]"
          />

           <select
           value={role}
           onChange={(e) => setRole(e.target.value)}
        className="w-full border border-pink-300 rounded-xl px-5 py-4 outline-none focus:border-[#c22970]"
>
           <option value="">Select Role</option>
           <option value="Bride">Bride</option>
           <option value="Groom">Groom</option>
         </select>

          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full border border-pink-300 rounded-xl px-5 py-4 outline-none focus:border-[#c22970]"
          />

          <input
            type="text"
            placeholder="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full border border-pink-300 rounded-xl px-5 py-4 outline-none focus:border-[#c22970]"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-pink-300 rounded-xl px-5 py-4 outline-none focus:border-[#c22970]"
          />

          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full border border-pink-300 rounded-xl px-5 py-4 outline-none focus:border-[#c22970]"
          />

        </div>

        {/* Register Button */}
        <button
          onClick={handleRegister}
          className="
            w-full
            mt-10
            py-4
            rounded-full
            bg-[#c22970]
            text-white
            text-xl
            hover:bg-[#aa1f61]
            transition
          "
        >
          Register
        </button>

        {/* Login Link */}
        <p className="text-center mt-6 text-gray-600">
          Already have an account?

          <button
            onClick={() => navigate("/login")}
            className="ml-2 text-[#c22970] font-semibold hover:underline"
          >
            Login
          </button>
        </p>

        {/* Back */}
        <div className="text-center mt-6">

          <button
            onClick={() => navigate("/register")}
            className="text-[#8B1E4A] hover:underline"
          >
            ← Back
          </button>

        </div>

      </div>

    </div>
  );
}

export default BrideRegister;
