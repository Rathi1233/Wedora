import { useNavigate } from "react-router-dom";
import flower from "../../assets/images/flower.png";

const categories = [
  { title: "Bridal Makeup", detail: "Makeup artists for your special day", icon: "💄" },
  { title: "Mehendi", detail: "Beautiful designs for every celebration", icon: "🌿" },
  { title: "Hairstyling", detail: "Elegant bridal and occasion styling", icon: "✨" },
  { title: "Photography", detail: "Capture moments you will treasure", icon: "📸" },
  { title: "Salons & Spa", detail: "Get wedding-ready with expert care", icon: "🪷" },
  { title: "Wedding Services", detail: "Discover more services in Chennai", icon: "💐" },
];

function LandingPage() {
  const navigate = useNavigate();

  const goToServices = () => navigate("/user/dashboard");

  return (
    <div className="min-h-screen overflow-hidden bg-[#fffafc] text-[#493640]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#f0dfe7] bg-[#fffafc]/95 backdrop-blur-md">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#home" className="shrink-0">
            <span className="block font-serif text-3xl font-bold tracking-[0.18em] text-[#8b1e4a]">WEDORA</span>
            <span className="block text-[9px] uppercase tracking-[0.23em] text-[#987482]">Your bridal marketplace</span>
          </a>

          <div className="hidden items-center gap-7 text-sm font-medium text-[#725766] lg:flex">
            <a href="#home" className="transition hover:text-[#bd2d70]">Home</a>
            <a href="#categories" className="transition hover:text-[#bd2d70]">Explore Services</a>
            <a href="#how-it-works" className="transition hover:text-[#bd2d70]">How It Works</a>
            <a href="#why-wedora" className="transition hover:text-[#bd2d70]">Why Wedora</a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button onClick={() => navigate("/login")} className="rounded-full px-4 py-2 text-sm font-semibold text-[#a32761] transition hover:bg-[#fbedf3] sm:px-5">
              Login
            </button>
            <button onClick={() => navigate("/register")} className="rounded-full bg-[#bd2d70] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-[#bd2d70]/20 transition hover:-translate-y-0.5 hover:bg-[#a92261] sm:px-5">
              Register
            </button>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section id="home" className="relative isolate scroll-mt-24 overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#f8e7ee_0%,#fffafc_58%,#fffafc_100%)]" />
          <img src={flower} alt="" aria-hidden="true" className="pointer-events-none absolute left-0 top-0 w-28 opacity-60 sm:w-48 lg:w-60" />
          <img src={flower} alt="" aria-hidden="true" className="pointer-events-none absolute right-0 top-0 w-28 scale-x-[-1] opacity-60 sm:w-48 lg:w-60" />

          <div className="mx-auto grid min-h-[590px] max-w-7xl items-center gap-10 px-5 py-20 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-24">
            <div className="relative z-10 mx-auto max-w-3xl text-center lg:mx-0 lg:text-left">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#edcfdd] bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#9c5273]">
                <span className="h-2 w-2 rounded-full bg-[#c99b2e]" /> Chennai's bridal marketplace
              </p>
              <h1 className="font-serif text-6xl font-semibold tracking-[0.08em] text-[#8b1e4a] sm:text-7xl lg:text-8xl">
                WEDORA
              </h1>
              <h2 className="mt-4 font-serif text-2xl leading-snug text-[#987482] sm:text-3xl lg:text-4xl">
                Your dream wedding starts with the perfect artist.
              </h2>
              <div className="mx-auto mt-7 h-[3px] w-28 rounded-full bg-[#d5a52f] lg:mx-0" />
              <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-[#665963] sm:text-lg lg:mx-0">
                Discover trusted bridal makeup artists, salons, mehendi experts, hairstylists and wedding professionals across Chennai — all in one beautiful platform.
              </p>
              <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <button onClick={goToServices} className="rounded-full bg-[#bd2d70] px-8 py-4 text-base font-semibold text-white shadow-lg shadow-[#bd2d70]/20 transition hover:-translate-y-1 hover:bg-[#a92261]">
                  Explore Services <span aria-hidden="true">→</span>
                </button>
                <button onClick={() => navigate("/register")} className="rounded-full border border-[#bd2d70] bg-white/70 px-8 py-4 text-base font-semibold text-[#a32761] transition hover:-translate-y-1 hover:bg-[#fff0f6]">
                  Join as a Professional
                </button>
              </div>
              <p className="mt-5 text-xs tracking-wide text-[#9b8490]">Discover · Compare · Book · Celebrate</p>
            </div>

            <div className="relative mx-auto hidden h-[420px] w-full max-w-[470px] lg:block">
              <div className="absolute inset-8 rotate-[-5deg] rounded-[48%_48%_18%_18%] border border-[#e8c8d6] bg-[#f5e2e9]" />
              <div className="absolute inset-14 rotate-[5deg] rounded-[48%_48%_18%_18%] bg-gradient-to-br from-[#f8dce7] via-[#f4e9e8] to-[#e9c8d6] shadow-2xl shadow-[#8b1e4a]/10" />
              <div className="absolute inset-x-0 top-24 text-center">
                <span className="text-7xl">🌸</span>
                <p className="mt-5 font-serif text-4xl text-[#8b1e4a]">Made for</p>
                <p className="font-serif text-4xl italic text-[#a66f86]">your moment</p>
                <div className="mx-auto mt-5 h-px w-24 bg-[#c99b2e]" />
                <p className="mt-4 text-xs uppercase tracking-[0.25em] text-[#8f7180]">Find your perfect artist</p>
              </div>
              <span className="absolute left-2 top-20 text-4xl">✿</span>
              <span className="absolute bottom-16 right-2 text-5xl text-[#c99b2e]">✧</span>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section id="categories" className="scroll-mt-24 bg-white px-5 py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#b17a91]">Find what you need</p>
              <h2 className="mt-3 font-serif text-3xl text-[#7f2449] sm:text-4xl">Explore Wedding Services</h2>
              <p className="mt-4 leading-7 text-[#786a73]">Everything you need to get ready for your big day, brought together in one place.</p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <button key={category.title} onClick={goToServices} className="group rounded-2xl border border-[#f0dfe7] bg-[#fffafd] p-7 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#dfb5c8] hover:shadow-xl hover:shadow-[#8b1e4a]/[0.07]">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f8eaf0] text-3xl transition group-hover:scale-110">{category.icon}</span>
                  <h3 className="mt-5 font-serif text-xl font-semibold text-[#84264d]">{category.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#81727b]">{category.detail}</p>
                  <span className="mt-5 inline-block text-sm font-semibold text-[#b52b6b]">Explore services <span aria-hidden="true">→</span></span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-24 bg-[#fbf2f6] px-5 py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#b17a91]">Simple and seamless</p>
              <h2 className="mt-3 font-serif text-3xl text-[#7f2449] sm:text-4xl">Your wedding planning, made easier</h2>
            </div>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["01", "Discover", "Browse wedding professionals and services in Chennai."],
                ["02", "Compare", "Explore service details, prices and artist profiles."],
                ["03", "Book", "Choose a service and send your booking request."],
                ["04", "Celebrate", "Keep track of your bookings in one place."],
              ].map(([number, title, description]) => (
                <div key={number} className="text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#dfb6c9] bg-white font-serif text-xl text-[#a32761] shadow-sm">{number}</span>
                  <h3 className="mt-5 font-serif text-xl text-[#84264d]">{title}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#786a73]">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Wedora */}
        <section id="why-wedora" className="scroll-mt-24 px-5 py-20 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 rounded-[2rem] bg-[#7f2449] px-7 py-12 text-white sm:px-12 lg:grid-cols-[1fr_1fr] lg:items-center lg:py-16">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#f1c9d9]">A little help goes a long way</p>
              <h2 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">A thoughtful way to find your wedding team.</h2>
              <p className="mt-5 max-w-xl leading-8 text-white/80">Wedora brings local professionals and customers together, helping you discover services, view details and manage booking requests with more confidence.</p>
              <button onClick={goToServices} className="mt-8 rounded-full bg-white px-7 py-3 font-semibold text-[#8b1e4a] transition hover:-translate-y-0.5 hover:bg-[#fff0f6]">Start exploring <span aria-hidden="true">→</span></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["⌖", "Local discovery", "Explore professionals across Chennai"],
                ["♡", "Compare options", "Review services and pricing"],
                ["✧", "AI assistance", "Get help while planning"],
                ["▣", "Booking hub", "Keep your requests organised"],
              ].map(([icon, title, detail]) => (
                <div key={title} className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                  <span className="text-2xl text-[#f4d39a]">{icon}</span>
                  <h3 className="mt-3 font-serif text-lg">{title}</h3>
                  <p className="mt-2 text-xs leading-5 text-white/70">{detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 pb-20">
          <div className="mx-auto max-w-4xl text-center">
            <span className="text-3xl">💐</span>
            <h2 className="mt-4 font-serif text-3xl text-[#7f2449] sm:text-4xl">Let the wedding planning begin.</h2>
            <p className="mt-4 text-[#786a73]">Find the artists and services that make your celebration yours.</p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <button onClick={() => navigate("/register")} className="rounded-full bg-[#bd2d70] px-8 py-3.5 font-semibold text-white transition hover:bg-[#a92261]">Create an account</button>
              <button onClick={() => navigate("/login")} className="rounded-full border border-[#bd2d70] px-8 py-3.5 font-semibold text-[#a32761] transition hover:bg-[#fff0f6]">Login</button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#f0dfe7] bg-[#fff6fa] px-5 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-serif text-2xl font-bold tracking-[0.16em] text-[#8b1e4a]">WEDORA</p>
            <p className="mt-1 text-xs text-[#927d88]">Find your artist. Plan your perfect day.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-5 text-sm text-[#786a73]">
            <a href="#home" className="hover:text-[#bd2d70]">Home</a>
            <a href="#categories" className="hover:text-[#bd2d70]">Services</a>
            <a href="#how-it-works" className="hover:text-[#bd2d70]">How it works</a>
            <button onClick={() => navigate("/login")} className="hover:text-[#bd2d70]">Login</button>
          </div>
          <p className="text-xs text-[#a18e98]">© {new Date().getFullYear()} Wedora</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
