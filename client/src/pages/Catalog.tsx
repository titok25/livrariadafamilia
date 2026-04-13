/*
 * Catalog — Livrarias Família Cristã
 * Design: Elegância Sacra Contemporânea
 * Grid de produtos com paginação, busca e ordenação
 */

import { useState, useMemo } from "react";
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";
import { products } from "@/lib/products";

const PER_PAGE = 24;

export default function Catalog() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("az");
  const [cartOpen, setCartOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = [...products];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.title.toLowerCase().includes(q));
    }

    switch (sort) {
      case "az":
        list.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
        break;
      case "za":
        list.sort((a, b) => b.title.localeCompare(a.title, "pt-BR"));
        break;
      case "price_asc":
        list.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
        break;
      case "price_desc":
        list.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
        break;
      case "discount":
        list.sort((a, b) => {
          const da = a.comparePrice ? (1 - parseFloat(a.price) / parseFloat(a.comparePrice)) : 0;
          const db = b.comparePrice ? (1 - parseFloat(b.price) / parseFloat(b.comparePrice)) : 0;
          return db - da;
        });
        break;
    }

    return list;
  }, [search, sort]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleSearch = (v: string) => {
    setSearch(v);
    setPage(1);
  };

  const handleSort = (v: string) => {
    setSort(v);
    setPage(1);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Breadcrumb */}
      <div className="border-b" style={{ background: "oklch(0.97 0.005 90)", borderColor: "oklch(0.9 0.01 90)" }}>
        <div className="container py-3">
          <nav className="text-xs" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
            <span>Página inicial</span>
            <span className="mx-2">›</span>
            <span style={{ color: "oklch(0.18 0.08 15)", fontWeight: 600 }}>Todos os produtos</span>
          </nav>
        </div>
      </div>

      <main className="flex-1 container py-8">
        {/* Título */}
        <div className="mb-2">
          <h1
            className="text-3xl font-bold"
            style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
          >
            Todos os Produtos
          </h1>
        </div>
        <div className="gold-divider mb-6" />

        {/* Controles */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {/* Busca */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "oklch(0.55 0.02 30)" }} />
            <input
              type="text"
              placeholder="Pesquisar produtos..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border rounded-lg outline-none focus:ring-2"
              style={{
                borderColor: "oklch(0.9 0.01 90)",
                fontFamily: "'Lato', sans-serif",
                background: "white",
                color: "oklch(0.2 0.01 30)",
              }}
            />
          </div>

          {/* Ordenação */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 flex-shrink-0" style={{ color: "oklch(0.55 0.02 30)" }} />
            <select
              value={sort}
              onChange={(e) => handleSort(e.target.value)}
              className="text-sm border rounded-lg px-3 py-2 outline-none"
              style={{
                borderColor: "oklch(0.9 0.01 90)",
                fontFamily: "'Lato', sans-serif",
                background: "white",
                color: "oklch(0.2 0.01 30)",
              }}
            >
              <option value="az">Ordem alfabética, A–Z</option>
              <option value="za">Ordem alfabética, Z–A</option>
              <option value="price_asc">Menor preço</option>
              <option value="price_desc">Maior preço</option>
              <option value="discount">Maior desconto</option>
            </select>
          </div>
        </div>

        {/* Contagem */}
        <p className="text-sm mb-6" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
          Mostrando {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} de {filtered.length} produtos
        </p>

        {/* Grid */}
        {paginated.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {paginated.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} onAddToCart={() => setCartOpen(true)} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-lg" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Playfair Display', serif" }}>
              Nenhum produto encontrado para "{search}"
            </p>
          </div>
        )}

        {/* Paginação */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 rounded-lg border transition-colors disabled:opacity-40"
              style={{ borderColor: "oklch(0.9 0.01 90)" }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className="w-9 h-9 rounded-lg text-sm font-medium transition-colors"
                style={{
                  background: p === page ? "oklch(0.35 0.12 15)" : "white",
                  color: p === page ? "oklch(0.98 0.005 90)" : "oklch(0.35 0.01 30)",
                  border: `1px solid ${p === page ? "oklch(0.35 0.12 15)" : "oklch(0.9 0.01 90)"}`,
                  fontFamily: "'Lato', sans-serif",
                }}
              >
                {p}
              </button>
            ))}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-2 rounded-lg border transition-colors disabled:opacity-40"
              style={{ borderColor: "oklch(0.9 0.01 90)" }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </main>

      <Footer />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
