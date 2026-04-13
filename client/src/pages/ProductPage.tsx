/*
 * ProductPage — Livrarias Família Cristã
 * Design: Elegância Sacra Contemporânea
 * Layout split-screen: galeria à esquerda, info à direita
 */

import { useState } from "react";
import { Link, useParams } from "wouter";
import { ChevronLeft, ChevronRight, ShoppingCart, Truck, Shield, Star, Share2, Heart } from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";
import { products } from "@/lib/products";
import { useCart } from "@/contexts/CartContext";

export default function ProductPage() {
  const { handle } = useParams<{ handle: string }>();
  const product = products.find((p) => p.handle === handle);
  const { addItem } = useCart();

  const [activeImg, setActiveImg] = useState(0);
  const [thumbStart, setThumbStart] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      id: product.id,
      handle: product.handle,
      title: product.title,
      price: product.price,
      image: product.images[0] || "",
    });
    toast.success(`${product.title} adicionado ao carrinho!`);
    setCartOpen(true);
  };

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-20 text-center">
          <h1 className="text-2xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
            Produto não encontrado
          </h1>
          <Link href="/catalogo">
            <button className="btn-primary px-6 py-2 rounded-lg text-sm">
              Voltar ao Catálogo
            </button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const formattedPrice = parseFloat(product.price).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formattedCompare = product.comparePrice
    ? parseFloat(product.comparePrice).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : null;

  const images = product.images.length > 0 ? product.images : [""];
  const visibleThumbs = images.slice(thumbStart, thumbStart + 5);

  // Produtos relacionados (excluindo o atual, pegar 4)
  const related = products.filter((p) => p.handle !== handle).slice(0, 4);

  // Formatar descrição com quebras de linha
  const descLines = product.description.split("\n").filter((l) => l.trim());

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Breadcrumb */}
      <div className="border-b" style={{ background: "oklch(0.97 0.005 90)", borderColor: "oklch(0.9 0.01 90)" }}>
        <div className="container py-3">
          <nav className="text-xs flex items-center gap-1 flex-wrap" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
            <Link href="/" className="hover:opacity-70">Página inicial</Link>
            <span>›</span>
            <Link href="/catalogo" className="hover:opacity-70">Catálogo</Link>
            <span>›</span>
            <span className="line-clamp-1" style={{ color: "oklch(0.18 0.08 15)", fontWeight: 600 }}>{product.title}</span>
          </nav>
        </div>
      </div>

      <main className="flex-1 container py-8">
        {/* Layout principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
          {/* Galeria */}
          <div className="flex flex-col gap-4">
            {/* Imagem principal */}
            <div
              className="relative rounded-xl overflow-hidden border flex items-center justify-center"
              style={{ background: "oklch(0.97 0.005 90)", borderColor: "oklch(0.9 0.01 90)", aspectRatio: "1/1" }}
            >
              {product.discount && (
                <div className="discount-badge absolute top-3 left-3 z-10 text-sm px-3 py-1">
                  {product.discount}
                </div>
              )}
              {images[activeImg] ? (
                <img
                  src={images[activeImg]}
                  alt={product.title}
                  className="w-full h-full object-contain p-4"
                />
              ) : (
                <span className="text-8xl">📖</span>
              )}

              {/* Setas */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImg((i) => (i - 1 + images.length) % images.length)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center shadow transition-opacity hover:opacity-80"
                    style={{ background: "white", color: "oklch(0.35 0.12 15)" }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveImg((i) => (i + 1) % images.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center shadow transition-opacity hover:opacity-80"
                    style={{ background: "white", color: "oklch(0.35 0.12 15)" }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all"
                    style={{
                      borderColor: i === activeImg ? "oklch(0.35 0.12 15)" : "oklch(0.9 0.01 90)",
                      background: "oklch(0.97 0.005 90)",
                    }}
                  >
                    {img ? (
                      <img src={img} alt={`${product.title} ${i + 1}`} className="w-full h-full object-contain p-1" />
                    ) : (
                      <span className="text-xl flex items-center justify-center h-full">📖</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Informações */}
          <div className="flex flex-col gap-5">
            {/* Título */}
            <div>
              <h1
                className="text-2xl md:text-3xl font-bold leading-tight mb-2"
                style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
              >
                {product.title}
              </h1>
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-4 h-4 fill-current" style={{ color: "oklch(0.75 0.12 75)" }} />
                  ))}
                </div>
                <span className="text-xs" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
                  (Produto verificado)
                </span>
              </div>
            </div>

            <div className="gold-divider" />

            {/* Preço */}
            <div className="flex flex-col gap-1">
              {formattedCompare && (
                <div className="flex items-center gap-2">
                  <span className="price-original text-base">R$ {formattedCompare}</span>
                  {product.discount && (
                    <span className="discount-badge">{product.discount}</span>
                  )}
                </div>
              )}
              <div className="flex items-baseline gap-1">
                <span className="text-xs" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>R$</span>
                <span
                  className="text-4xl font-black"
                  style={{ color: "oklch(0.35 0.12 15)", fontFamily: "'Lato', sans-serif" }}
                >
                  {formattedPrice}
                </span>
              </div>
              <p className="text-xs" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
                Em até 12x sem juros no cartão
              </p>
            </div>

            {/* Botões */}
            <div className="flex flex-col gap-3">
              <button
                onClick={handleAddToCart}
                className="btn-primary w-full py-4 rounded-lg text-sm uppercase tracking-wider font-bold flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-5 h-5" />
                Adicionar ao Carrinho
              </button>
              <div className="flex gap-2">
                <button
                  className="flex-1 py-3 rounded-lg text-sm font-medium border flex items-center justify-center gap-2 transition-colors hover:opacity-80"
                  style={{ borderColor: "oklch(0.9 0.01 90)", color: "oklch(0.35 0.01 30)", fontFamily: "'Lato', sans-serif" }}
                >
                  <Heart className="w-4 h-4" />
                  Favoritar
                </button>
                <button
                  className="flex-1 py-3 rounded-lg text-sm font-medium border flex items-center justify-center gap-2 transition-colors hover:opacity-80"
                  style={{ borderColor: "oklch(0.9 0.01 90)", color: "oklch(0.35 0.01 30)", fontFamily: "'Lato', sans-serif" }}
                >
                  <Share2 className="w-4 h-4" />
                  Compartilhar
                </button>
              </div>
            </div>

            {/* Benefícios */}
            <div className="rounded-xl p-4 flex flex-col gap-3" style={{ background: "oklch(0.97 0.005 90)" }}>
              {[
                { icon: Truck, text: "Frete grátis para todo o Brasil" },
                { icon: Shield, text: "Compra 100% segura e garantida" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2">
                  <Icon className="w-4 h-4 flex-shrink-0" style={{ color: "oklch(0.35 0.12 15)" }} />
                  <span className="text-sm" style={{ color: "oklch(0.35 0.01 30)", fontFamily: "'Lato', sans-serif" }}>
                    {text}
                  </span>
                </div>
              ))}
            </div>

            {/* Vendor */}
            {product.vendor && (
              <p className="text-xs" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
                Vendido por: <strong style={{ color: "oklch(0.35 0.12 15)" }}>{product.vendor}</strong>
              </p>
            )}
          </div>
        </div>

        {/* Descrição */}
        {product.description && (
          <section className="mb-16">
            <h2
              className="text-2xl font-bold mb-2"
              style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
            >
              Descrição do Produto
            </h2>
            <div className="gold-divider mb-6" />
            <div
              className="rounded-xl p-6 leading-relaxed"
              style={{ background: "oklch(0.99 0.005 90)", border: "1px solid oklch(0.9 0.01 90)" }}
            >
              {descLines.map((line, i) => (
                <p
                  key={i}
                  className="mb-3 last:mb-0 text-sm"
                  style={{ color: "oklch(0.25 0.01 30)", fontFamily: "'Lato', sans-serif", lineHeight: "1.8" }}
                >
                  {line}
                </p>
              ))}
            </div>
          </section>
        )}

        {/* Produtos Relacionados */}
        <section>
          <h2
            className="text-2xl font-bold mb-2"
            style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
          >
            Você também pode gostar
          </h2>
          <div className="gold-divider mb-6" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onAddToCart={() => setCartOpen(true)} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
