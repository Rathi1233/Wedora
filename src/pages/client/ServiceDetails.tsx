import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase/firebase";

type ServiceData = {
  serviceName?: string;
  category?: string;
  price?: number | string;
  duration?: string;
  description?: string;
  imageUrl?: string;
  companyId?: string;
};

type CompanyData = {
  businessName?: string;
  ownerName?: string;
  phone?: string;
  address?: string;
  category?: string;
};

function ServiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState<ServiceData | null>(null);
  const [company, setCompany] = useState<CompanyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchDetails = async () => {
      if (!id) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        const serviceSnapshot = await getDoc(doc(db, "services", id));

        if (!serviceSnapshot.exists()) {
          if (active) setNotFound(true);
          return;
        }

        const serviceData = serviceSnapshot.data() as ServiceData;
        if (active) setService(serviceData);

        // Each service stores the vendor's Firebase UID as companyId.
        // Use it to retrieve the actual business profile.
        if (serviceData.companyId) {
          const companySnapshot = await getDoc(
            doc(db, "companies", serviceData.companyId)
          );

          if (active && companySnapshot.exists()) {
            setCompany(companySnapshot.data() as CompanyData);
          }
        }
      } catch (error) {
        console.error("Unable to load service/vendor details:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDetails();
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f1f4]">
        <p className="text-xl font-semibold text-[#8B1E4A]">Loading service details...</p>
      </div>
    );
  }

  if (notFound || !service) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#f8f1f4] p-6">
        <h1 className="text-2xl font-semibold text-[#8B1E4A]">Service not found</h1>
        <button onClick={() => navigate(-1)} className="rounded-full bg-[#c22970] px-6 py-3 text-white">← Go back</button>
      </div>
    );
  }

  const vendorName = company?.businessName || "Vendor profile unavailable";

  return (
    <div className="min-h-screen bg-[#f8f1f4] p-5 sm:p-8 md:p-10">
      <div className="mx-auto max-w-7xl">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 rounded-full bg-[#c22970] px-6 py-3 font-medium text-white transition hover:bg-[#a81d5e]"
        >
          ← Back to services
        </button>

        <div className="overflow-hidden rounded-3xl bg-white shadow-xl">
          <div className="grid md:grid-cols-2">
            <div className="min-h-[300px] bg-gradient-to-br from-pink-100 to-rose-50 md:min-h-[600px]">
              {service.imageUrl ? (
                <img
                  src={service.imageUrl}
                  alt={service.serviceName || "Wedding service"}
                  className="h-full min-h-[300px] w-full object-cover md:min-h-[600px]"
                />
              ) : (
                <div className="flex min-h-[300px] h-full items-center justify-center text-7xl">💐</div>
              )}
            </div>

            <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b17a91]">Wedora service</p>
              <h1 className="mt-2 text-3xl font-bold leading-tight text-[#8B1E4A] sm:text-4xl">
                {service.serviceName || "Wedding service"}
              </h1>

              <span className="mt-4 w-fit rounded-full bg-pink-100 px-4 py-2 text-sm font-medium text-[#8B1E4A]">
                {service.category || "Wedding service"}
              </span>

              <div className="mt-6 rounded-2xl border border-pink-100 bg-[#fff9fb] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#a66b84]">Provided by</p>
                <div className="mt-2 flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pink-100 text-xl">🏢</div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-bold text-[#7f2449]">{vendorName}</h2>
                    {company?.ownerName && <p className="mt-1 text-sm text-slate-600">Owner: {company.ownerName}</p>}
                    {company?.address && <p className="mt-2 text-sm leading-5 text-slate-600">📍 {company.address}</p>}
                    {company?.phone && <p className="mt-2 text-sm text-slate-600">☎ {company.phone}</p>}
                    {service.companyId && company && (
                      <button
                        onClick={() => navigate(`/company/${service.companyId}`)}
                        className="mt-3 text-sm font-semibold text-[#b12667] hover:underline"
                      >
                        View vendor profile →
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-slate-100 pb-6">
                <div>
                  <p className="text-xs text-slate-500">Service price</p>
                  <p className="text-3xl font-bold text-slate-900">₹{Number(service.price || 0).toLocaleString("en-IN")}</p>
                </div>
                {service.duration && (
                  <div>
                    <p className="text-xs text-slate-500">Duration</p>
                    <p className="mt-1 text-base font-medium text-slate-700">⏱ {service.duration}</p>
                  </div>
                )}
              </div>

              <div className="mt-6">
                <h2 className="text-xl font-semibold text-[#8B1E4A]">About this service</h2>
                <p className="mt-3 whitespace-pre-line text-base leading-7 text-slate-600">
                  {service.description || "Contact the vendor for more information about this service."}
                </p>
              </div>

              <button
                onClick={() => navigate(`/booking/${id}`)}
                className="mt-9 w-full rounded-full bg-[#c22970] py-4 text-lg font-semibold text-white shadow-sm transition hover:bg-[#a81d5e]"
              >
                Book this service
              </button>
              <p className="mt-3 text-center text-xs text-slate-400">You'll be asked to sign in when you book.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ServiceDetails;
