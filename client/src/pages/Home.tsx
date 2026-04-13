/*
 * Home — Livrarias Família Cristã
 * Design: Elegância Sacra Contemporânea
 * Hero com banner, destaques e CTA para catálogo
 */

import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, BookOpen, Star, Truck, Shield } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";
import { products } from "@/lib/products";

export default function Home() {
  const [cartOpen, setCartOpen] = useState(false);
  // Pegar os primeiros 8 produtos como destaques
  const featured = products.slice(0, 8);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero Banner */}
      <section
        className="relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, oklch(0.18 0.08 15) 0%, oklch(0.25 0.1 15) 50%, oklch(0.18 0.06 10) 100%)",
          minHeight: "420px",
        }}
      >
        {/* Padrão decorativo */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C9A227' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="container relative z-10 py-16 md:py-24">
          <div className="max-w-2xl">
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4"
              style={{ background: "oklch(0.75 0.12 75 / 0.2)", color: "oklch(0.75 0.12 75)", fontFamily: "'Lato', sans-serif" }}
            >
              <Star className="w-3 h-3 fill-current" />
              Sua Livraria Cristã de Confiança
            </div>

            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4"
              style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.98 0.005 90)" }}
            >
              Bíblias &amp; Livros
              <br />
              <span style={{ color: "oklch(0.75 0.12 75)" }}>Cristãos</span>
            </h1>

            <p
              className="text-base md:text-lg mb-8 leading-relaxed"
              style={{ color: "oklch(0.78 0.02 30)", fontFamily: "'Lato', sans-serif" }}
            >
              Mais de 60 produtos com até 80% de desconto. Bíblias de estudo, kits para casais, livros devocionais e muito mais.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link href="/catalogo">
                <button
                  className="btn-primary flex items-center gap-2 px-6 py-3 rounded-lg text-sm uppercase tracking-wider font-bold"
                >
                  Ver Catálogo Completo
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-6 mt-10">
              {[
                { value: "64+", label: "Produtos" },
                { value: "80%", label: "Desconto máx." },
                { value: "R$ 59,90", label: "A partir de" },
              ].map(({ value, label }) => (
                <div key={label}>
                  <div className="text-2xl font-bold" style={{ color: "oklch(0.75 0.12 75)", fontFamily: "'Playfair Display', serif" }}>
                    {value}
                  </div>
                  <div className="text-xs" style={{ color: "oklch(0.65 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Decoração lateral */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 hidden lg:flex items-center justify-center opacity-20">
          <BookOpen className="w-64 h-64" style={{ color: "oklch(0.75 0.12 75)" }} />
        </div>
      </section>

      {/* Benefícios */}
      <section className="border-b" style={{ background: "oklch(0.97 0.005 90)", borderColor: "oklch(0.9 0.01 90)" }}>
        <div className="container py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Truck, text: "Frete Grátis para todo o Brasil" },
              { icon: Shield, text: "Compra 100% Segura" },
              { icon: BookOpen, text: "Produtos Originais e Garantidos" },
              { icon: Star, text: "Melhores Preços do Mercado" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2">
                <Icon className="w-5 h-5 flex-shrink-0" style={{ color: "oklch(0.35 0.12 15)" }} />
                <span className="text-xs font-medium" style={{ color: "oklch(0.3 0.01 30)", fontFamily: "'Lato', sans-serif" }}>
                  {text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Produtos em Destaque */}
      <main className="flex-1 container py-12">
        <div className="flex items-center justify-between mb-2">
          <h2
            className="text-2xl md:text-3xl font-bold"
            style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
          >
            Produtos em Destaque
          </h2>
          <Link href="/catalogo" className="text-sm font-medium flex items-center gap-1 hover:opacity-70 transition-opacity" style={{ color: "oklch(0.35 0.12 15)" }}>
            Ver todos <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="gold-divider mb-8" />

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {featured.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} onAddToCart={() => setCartOpen(true)} />
          ))}
        </div>

        <div className="text-center mt-10">
          <Link href="/catalogo">
            <button className="btn-primary px-8 py-3 rounded-lg text-sm uppercase tracking-wider font-bold flex items-center gap-2 mx-auto">
              Ver Todos os {products.length} Produtos
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </div>
      </main>

      <Footer />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
