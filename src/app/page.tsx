import React from "react";
import { queryPrices } from "@/lib/prices";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PricesDashboard } from "@/components/PricesDashboard";
import { DisclaimerModal } from "@/components/DisclaimerModal";
import { SearchProvider } from "@/context/SearchContext";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialData = queryPrices({
    page: 1,
    limit: 40,
    sortBy: "name",
    sortOrder: "asc",
  });

  return (
    <SearchProvider>
      <div className="flex flex-col min-h-screen bg-zinc-950 text-zinc-100">
        <Navbar />

        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
          <PricesDashboard initialData={initialData} />
        </main>

        <Footer />

        {/* First visit disclaimer dialog */}
        <DisclaimerModal />
      </div>
    </SearchProvider>
  );
}
