import { useNavigate } from "react-router-dom";

function RegisterChoice() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f8f1f4] flex items-center justify-center">

      <div className="bg-white p-10 rounded-3xl shadow-xl w-[420px] text-center">

        <h1
          className="text-4xl font-bold text-[#8B1E4A]"
          style={{ fontFamily: "Playfair Display" }}
        >
          Register
        </h1>

        <button
          onClick={() => navigate("/register/bride")}
          className="w-full mt-10 py-4 rounded-xl bg-[#c22970] text-white text-xl hover:bg-[#aa1f61] transition"
        >
          Bride / Groom
        </button>

        <button
          onClick={() => navigate("/register/company")}
          className="w-full mt-5 py-4 rounded-xl border-2 border-[#c22970] text-[#c22970] text-xl hover:bg-[#c22970] hover:text-white transition"
        >
          Company
        </button>

      </div>

    </div>
  );
}

export default RegisterChoice;