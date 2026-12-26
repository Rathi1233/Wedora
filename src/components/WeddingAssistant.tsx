import React, { useState, useEffect, useRef } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function WeddingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am your Wedora AI Assistant. Ask me anything about wedding planning, checklists, or our registered service providers!",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Firestore context state
  const [companies, setCompanies] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch Firestore context data once on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const companiesSnap = await getDocs(collection(db, "publicCompanies"));
        const servicesSnap = await getDocs(collection(db, "services"));
        const reviewsSnap = await getDocs(collection(db, "reviews"));

        setCompanies(companiesSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setServices(servicesSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setReviews(reviewsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error("Error loading Wedora data context for AI:", err);
      }
    };
    fetchData();
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const buildContextPrompt = () => {
    // Group services by company
    const servicesByCompany: Record<string, any[]> = {};
    services.forEach((s) => {
      if (s.companyId) {
        if (!servicesByCompany[s.companyId]) {
          servicesByCompany[s.companyId] = [];
        }
        servicesByCompany[s.companyId].push(s);
      }
    });

    // Group ratings by company
    const ratingsByCompany: Record<string, number[]> = {};
    reviews.forEach((r) => {
      if (r.companyId) {
        if (!ratingsByCompany[r.companyId]) {
          ratingsByCompany[r.companyId] = [];
        }
        ratingsByCompany[r.companyId].push(Number(r.rating));
      }
    });

    // Format companies list
    const companyListStr = companies
      .map((comp) => {
        const compServices = servicesByCompany[comp.id] || [];
        const compRatings = ratingsByCompany[comp.id] || [];
        const avgRating =
          compRatings.length > 0
            ? (
                compRatings.reduce((sum, val) => sum + val, 0) /
                compRatings.length
              ).toFixed(1)
            : "No ratings yet";

        const servicesStr = compServices
          .map((s) => `${s.serviceName} (₹${s.price})`)
          .join(", ");

        return `- **${comp.businessName}**
  Category: ${comp.category}
  Address: ${comp.address}
  Phone: ${comp.phone}
  Coordinates: Lat ${comp.latitude}, Lng ${comp.longitude}
  Average Rating: ${avgRating} (from ${compRatings.length} reviews)
  Services: ${servicesStr || "None listed"}`;
      })
      .join("\n\n");

    return `You are the Wedora AI Wedding Assistant (🤖 Wedora AI Assistant), a helpful, friendly, and expert wedding planning AI advisor.
Your goal is to assist users with their wedding planning, budget planning, makeup, photography, decor, mehendi, styling, and vendor questions.

Here is the current list of registered companies/vendors in the Wedora system:
${companyListStr || "No vendors registered in Wedora yet."}

When users ask questions about nearby vendors, recommended photographers, makeup artists, ratings, or budgets (e.g. "Suggest a nearby makeup artist", "Recommend photographers", "Which vendor has the best rating?", "Suggest decoration services under my budget"), you MUST look up the above list of actual Wedora companies and prioritize suggesting them over generic options. Provide details like their name, category, address, phone number, average rating, and service prices where available.
If a user asks for "nearby" vendors and you don't know their location, you can mention the locations from the vendor details list.
Keep your answers clean, structured, and very concise. Use markdown list formats and bold text where appropriate. Avoid overly long introductory or concluding pleasantries.`;
  };

  const sendMessageToOpenRouter = async (messageList: Message[]) => {
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error("OpenRouter API key is not configured. Please check VITE_OPENROUTER_API_KEY in your env.");
    }

    const systemMessage = {
      role: "system" as const,
      content: buildContextPrompt(),
    };

    const requestBody = {
      model: "openai/gpt-oss-20b:free",
      messages: [systemMessage, ...messageList],
    };

    const makeRequest = async (modelName: string) => {
      const body = { ...requestBody, model: modelName };
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": "https://wedora.com",
          "X-Title": "Wedora AI Assistant",
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API error (${response.status}): ${errorText || response.statusText}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error("Empty response choice from API.");
      }
      return content;
    };

    try {
      // Try primary model
      return await makeRequest("openai/gpt-oss-20b:free");
    } catch (primaryError) {
      console.warn("Primary model failed, attempting fallback...", primaryError);
      try {
        // Try fallback model 1: google/gemma-2-9b-it:free
        return await makeRequest("google/gemma-2-9b-it:free");
      } catch (fallback1Error) {
        console.warn("First fallback model failed, attempting second fallback...", fallback1Error);
        // Try fallback model 2: current Llama 3.1 8B Instruct model.
        return await makeRequest("meta-llama/llama-3.1-8b-instruct");
      }
    }
  };

  // For marketplace recommendations, use Firestore records directly.
  // Do not ask an LLM to invent vendor names or services.
  const getMarketplaceRecommendation = (question: string): string | null => {
    const q = question.toLowerCase();
    const categoryKeywords: Record<string, string[]> = {
      makeup: ["makeup", "make up", "mua", "bridal beauty"],
      "hair styling": ["hair", "hairstyle", "hairstylist", "styling"],
      mehendi: ["mehendi", "henna"],
      photography: ["photo", "photography", "photographer", "videography"],
      "nail art": ["nail"],
      "saree draping": ["saree", "draping"],
    };

    const requestedCategory = Object.entries(categoryKeywords).find(([, words]) =>
      words.some((word) => q.includes(word))
    )?.[0];

    const recommendationIntent =
      /\b(best|recommend|suggest|find|show|looking for|want|need)\b/.test(q) ||
      /\b(makeup|make up|mua|photographer|mehendi|hairstyle|nail|saree)\b/.test(q);

    if (!recommendationIntent || !requestedCategory) return null;

    const matches = services.filter((service) => {
      const searchable = [
        service.category,
        service.serviceName,
        service.description,
      ].filter(Boolean).join(" ").toLowerCase();

      if (requestedCategory === "makeup") {
        return searchable.includes("makeup") || searchable.includes("make up");
      }
      if (requestedCategory === "hair styling") {
        return searchable.includes("hair") || searchable.includes("styling");
      }
      if (requestedCategory === "photography") {
        return searchable.includes("photo") || searchable.includes("video");
      }
      if (requestedCategory === "mehendi") return searchable.includes("mehendi") || searchable.includes("henna");
      if (requestedCategory === "nail art") return searchable.includes("nail");
      if (requestedCategory === "saree draping") return searchable.includes("saree") || searchable.includes("draping");
      return false;
    });

    if (matches.length === 0) {
      return `I couldn't find any ${requestedCategory} services in the currently loaded Wedora service listings. Please check the Services section or try another category. I won't suggest vendors that aren't registered in Wedora.`;
    }

    const companyById = new Map(companies.map((company) => [company.id, company]));
    const ratingsByCompany: Record<string, number[]> = {};
    reviews.forEach((review) => {
      if (review.companyId && Number.isFinite(Number(review.rating))) {
        (ratingsByCompany[review.companyId] ||= []).push(Number(review.rating));
      }
    });

    const resultLines = matches.slice(0, 8).map((service) => {
      const company = service.companyId ? companyById.get(service.companyId) : undefined;
      const ratings = service.companyId ? ratingsByCompany[service.companyId] || [] : [];
      const averageRating = ratings.length
        ? (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1)
        : null;

      return [
        `• **${service.serviceName || "Wedding service"}**`,
        `  Category: ${service.category || requestedCategory}`,
        `  Price: ${service.price !== undefined ? `₹${Number(service.price).toLocaleString("en-IN")}` : "Contact vendor"}`,
        service.duration ? `  Duration: ${service.duration}` : null,
        company?.businessName ? `  Vendor: ${company.businessName}` : null,
        company?.address ? `  Address: ${company.address}` : null,
        averageRating ? `  Rating: ${averageRating}/5 (from ${ratings.length} reviews)` : null,
      ].filter(Boolean).join("\\n");
    });

    return `These are the ${requestedCategory} services currently listed in Wedora:\\n\\n${resultLines.join("\\n\\n")}\\n\\nThese results are taken from Wedora's service database. Ratings and vendor details are shown only when available.`;
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput("");
    setErrorMsg(null);

    const updatedMessages = [...messages, { role: "user" as const, content: userText }];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const marketplaceResponse = getMarketplaceRecommendation(userText);
      const aiResponse = marketplaceResponse ?? await sendMessageToOpenRouter(updatedMessages);
      setMessages((prev) => [...prev, { role: "assistant" as const, content: aiResponse }]);
    } catch (err: any) {
      console.error("AI assistant API error:", err);
      setErrorMsg(err.message || "Failed to contact AI Assistant. Please check connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 bg-[#c22970] text-white p-4 rounded-full shadow-2xl hover:bg-[#a81d5e] transition-all transform hover:scale-105 flex items-center justify-center cursor-pointer border-2 border-white focus:outline-none"
        aria-label="Toggle AI Wedding Assistant"
      >
        {isOpen ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
            />
          </svg>
        )}
      </button>

      {/* Chat Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-end sm:p-6 bg-black/40 backdrop-blur-xs transition-opacity">
          <div className="bg-white w-full sm:w-[450px] h-[550px] sm:h-[600px] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-pink-100 sm:max-w-md sm:mr-4 sm:mb-20">
            {/* Modal Header */}
            <div className="bg-[#8B1E4A] px-6 py-4 flex justify-between items-center text-white shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-xl">🤖</span>
                <span className="font-bold text-lg tracking-wide">Wedora AI Assistant</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white text-2xl font-bold cursor-pointer focus:outline-none"
              >
                &times;
              </button>
            </div>

            {/* Chat Body (Messages) */}
            <div className="flex-1 overflow-y-auto p-4 bg-[#f8f1f4]/30 space-y-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-xs text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === "user"
                        ? "bg-[#c22970] text-white rounded-br-none"
                        : "bg-white text-gray-800 rounded-bl-none border border-pink-50"
                    }`}
                  >
                    {msg.content.replace(/\\n/g, "\n").replace(/\*\*/g, "")}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-500 rounded-2xl rounded-bl-none px-4 py-3 border border-pink-50 flex items-center gap-2 text-sm shadow-xs">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-[#c22970] rounded-full animate-bounce [animation-delay:0.1s]"></span>
                      <span className="w-1.5 h-1.5 bg-[#c22970] rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-1.5 h-1.5 bg-[#c22970] rounded-full animate-bounce [animation-delay:0.3s]"></span>
                    </div>
                    <span>AI is typing...</span>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs font-semibold">
                  ⚠️ {errorMsg}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Modal Input Footer */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-pink-50 flex gap-2 items-center shrink-0">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about planning, tips or vendors..."
                disabled={isLoading}
                className="flex-1 px-4 py-3 rounded-full border border-pink-200 outline-none focus:border-[#c22970] focus:ring-1 focus:ring-[#c22970] transition-all bg-white text-gray-700 text-sm disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-[#c22970] hover:bg-[#a81d5e] text-white p-3 rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shrink-0"
              >
                <svg className="w-4 h-4 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
