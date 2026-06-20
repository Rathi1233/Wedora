import { useNavigate } from "react-router-dom";
import flower from "../../assets/images/flower.png";

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8f1f4] flex flex-col items-center justify-center">

      {/* TOP LEFT */}
      <img
        src={flower}
        alt=""
        className="absolute top-0 left-0 w-24 md:w-[235px] opacity-80 animate-floatSlow pointer-events-none"
      />

      {/* TOP LEFT 2 */}
      <img
        src={flower}
        alt=""
        className="hidden lg:block absolute top-0 left-55 w-[235px] opacity-80 animate-floatMain pointer-events-none"
      />

      {/* TOP RIGHT */}
      <img
        src={flower}
        alt=""
        className="absolute top-0 right-0 w-24 md:w-[235px] scale-x-[-1] opacity-80 animate-floatSlow pointer-events-none"
      />

      {/* TOP RIGHT 2 */}
      <img
        src={flower}
        alt=""
        className="hidden lg:block absolute top-0 right-55 w-[235px] scale-x-[-1] opacity-80 animate-floatMain pointer-events-none"
      />

      {/* CONTENT */}
      <div className="z-10 text-center px-6 fade-up">

        {/* LOGO */}
        <h1
          className="text-5xl sm:text-7xl md:text-8xl lg:text-[110px] font-bold tracking-[0.05em] sm:tracking-[0.10em] lg:tracking-[0.20em] text-[#8B1E4A]"
          style={{
            fontFamily: "Playfair Display",
            textShadow: "0px 2px 10px rgba(255,255,255,0.4)",
          }}
        >
          WEDORA
        </h1>

        {/* SUBTITLE */}
        <h2
          className="mt-2 text-xl sm:text-3xl md:text-4xl lg:text-[42px] text-[#8b6278]"
          style={{ fontFamily: "Playfair Display" }}
        >
          Chennai's Premier Bridal Marketplace
        </h2>

        {/* GOLD LINE */}
        <div className="w-36 h-[3px] bg-yellow-500 mx-auto mt-6 rounded-full"></div>

        {/* TAGLINE */}
        <p
          className="mt-5 italic text-[#9d7486] text-xl"
          style={{ fontFamily: "Playfair Display" }}
        >
          Your dream wedding starts with the perfect artist.
        </p>

        {/* DESCRIPTION */}
        <p className="mt-8 max-w-5xl mx-auto text-base sm:text-lg md:text-xl lg:text-2xl leading-7 sm:leading-9 lg:leading-[50px] text-gray-600">
          Discover trusted bridal makeup artists, salons,
          mehendi experts, hairstylists and premium wedding
          services across Chennai — all in one beautiful platform.
        </p>

        {/* BUTTONS */}
        <div className="flex flex-col sm:flex-row justify-center gap-5 sm:gap-10 mt-10 sm:mt-14">

          <button
            onClick={() => navigate("/login")}
            className="
              px-12
              py-4
              rounded-full
              bg-[#c22970]
              text-white
              text-lg sm:text-xl lg:text-2xl
              shadow-xl
              hover:bg-[#aa1f61]
              hover:-translate-y-1
              transition-all
              duration-300
            "
          >
            Login
          </button>

          <button
            onClick={() => navigate("/register")}
            className="
              px-12
              py-4
              rounded-full
              border-2
              border-[#c22970]
              text-[#c22970]
              text-lg sm:text-xl lg:text-2xl
              hover:bg-[#c22970]
              hover:text-white
              hover:-translate-y-1
              shadow-md
              transition-all
              duration-300
            "
          >
            Register
          </button>

        </div>
      </div>
    </div>
  );
}

export default LandingPage;