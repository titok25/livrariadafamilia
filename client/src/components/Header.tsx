/*
 * Header — Livrarias Família Cristã
 * Design: Elegância Sacra Contemporânea
 * Fundo escuro bordô com logo e navegação
 */

import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, Search, Menu, X, BookOpen } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import CartDrawer from "./CartDrawer";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [location] = useLocation();
  const { itemCount, setOnCartOpen } = useCart();

  // Registrar callback para abrir carrinho automaticamente
  useEffect(() => {
    if (setOnCartOpen) {
      setOnCartOpen(() => setCartOpen(true));
    }
  }, [setOnCartOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 shadow-lg transition-all" style={{ background: "oklch(0.18 0.08 15)" }}>
        <div className="container">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 flex-shrink-0">
              <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "oklch(0.75 0.12 75)" }}>
                <BookOpen className="w-5 h-5" style={{ color: "oklch(0.18 0.08 15)" }} />
              </div>
              <div className="hidden sm:block">
                <div className="font-bold text-sm leading-tight" style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.98 0.005 90)" }}>
                  LIVRARIAS
                </div>
                <div className="text-xs leading-tight" style={{ color: "oklch(0.75 0.12 75)", fontFamily: "'Lato', sans-serif", letterSpacing: "0.15em" }}>
                  FAMÍLIA CRISTÃ
                </div>
              </div>
            </Link>

            {/* Nav Desktop */}
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-sm font-medium transition-colors hover:opacity-80" style={{ color: "oklch(0.98 0.005 90)", fontFamily: "'Lato', sans-serif", letterSpacing: "0.05em" }}>
                Início
              </Link>
              <Link href="/catalogo" className="text-sm font-medium transition-colors hover:opacity-80" style={{ color: "oklch(0.98 0.005 90)", fontFamily: "'Lato', sans-serif", letterSpacing: "0.05em" }}>
                Catálogo
              </Link>
              <Link href="/contato" className="text-sm font-medium transition-colors hover:opacity-80" style={{ color: "oklch(0.98 0.005 90)", fontFamily: "'Lato', sans-serif", letterSpacing: "0.05em" }}>
                Contato
              </Link>
            </nav>

            {/* Ações */}
            <div className="flex items-center gap-3">
              <button className="p-2 rounded-full transition-colors hover:opacity-80" style={{ color: "oklch(0.98 0.005 90)" }}>
                <Search className="w-5 h-5" />
              </button>
              <button
                onClick={() => setCartOpen(true)}
                className="p-2 rounded-full transition-colors hover:opacity-80 relative group"
                style={{ color: "oklch(0.98 0.005 90)" }}
              >
                <ShoppingCart className="w-5 h-5 transition-transform group-hover:scale-110" />
                {itemCount > 0 && (
                  <span
                    className="absolute top-0 right-0 w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center animate-pulse"
                    style={{ background: "oklch(0.35 0.12 15)", color: "white" }}
                  >
                    {itemCount}
                  </span>
                )}
              </button>
              {/* Mobile menu */}
              <button
                className="md:hidden p-2 rounded-full transition-colors hover:opacity-80"
                style={{ color: "oklch(0.98 0.005 90)" }}
                onClick={() => setMenuOpen(!menuOpen)}
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Nav */}
          {menuOpen && (
            <div className="md:hidden border-t py-4 flex flex-col gap-3" style={{ borderColor: "oklch(0.3 0.08 15)" }}>
              <Link href="/" className="text-sm font-medium px-2 py-1" style={{ color: "oklch(0.98 0.005 90)" }} onClick={() => setMenuOpen(false)}>
                Início
              </Link>
              <Link href="/catalogo" className="text-sm font-medium px-2 py-1" style={{ color: "oklch(0.98 0.005 90)" }} onClick={() => setMenuOpen(false)}>
                Catálogo
              </Link>
              <Link href="/contato" className="text-sm font-medium px-2 py-1" style={{ color: "oklch(0.98 0.005 90)" }} onClick={() => setMenuOpen(false)}>
                Contato
              </Link>
              <button
                onClick={() => {
                  setCartOpen(true);
                  setMenuOpen(false);
                }}
                className="text-sm font-medium px-2 py-1 flex items-center gap-2 text-left"
                style={{ color: "oklch(0.98 0.005 90)" }}
              >
                <ShoppingCart className="w-4 h-4" />
                Carrinho ({itemCount})
              </button>
            </div>
          )}
        </div>
      </header>
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
