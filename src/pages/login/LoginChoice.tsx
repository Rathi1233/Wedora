import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../../firebase/firebase";

function LoginChoice() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const uid = userCredential.user.uid;

      // Check Bride/Groom
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        alert("Bride/Groom Login Successful");
        navigate("/user/dashboard");
        return;
      }

      // Check Company
      const companyRef = doc(db, "companies", uid);
      const companySnap = await getDoc(companyRef);

      if (companySnap.exists()) {
        alert("Company Login Successful");
        navigate("/company/dashboard");
        return;
      }

      alert("Account not found.");

    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f1f4] flex items-center justify-center px-4">

      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-10">

        <h1
          className="text-5xl font-bold text-center text-[#8B1E4A]"
          style={{ fontFamily: "Playfair Display" }}
        >
          Login
        </h1>

        <p className="text-center text-[#9d7486] italic mt-3">
          Welcome back to Wedora
        </p>

        <div className="space-y-5 mt-10">

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-pink-300 rounded-xl px-5 py-4 outline-none focus:border-[#c22970]"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-pink-300 rounded-xl px-5 py-4 outline-none focus:border-[#c22970]"
          />

        </div>

        <button
          onClick={handleLogin}
          className="w-full mt-8 py-4 rounded-full bg-[#c22970] text-white text-xl hover:bg-[#aa1f61] transition"
        >
          Login
        </button>

        <p className="text-center mt-6 text-gray-600">
          Don't have an account?
        </p>

        <div className="flex gap-4 mt-4">

          <button
            onClick={() => navigate("/register/bride")}
            className="flex-1 border border-[#c22970] rounded-xl py-3 text-[#c22970] hover:bg-[#c22970] hover:text-white transition"
          >
            Bride/Groom
          </button>

          <button
            onClick={() => navigate("/register/company")}
            className="flex-1 border border-[#c22970] rounded-xl py-3 text-[#c22970] hover:bg-[#c22970] hover:text-white transition"
          >
            Company
          </button>

        </div>

      </div>

    </div>
  );
}

export default LoginChoice;