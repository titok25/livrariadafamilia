/*
 * ProductCard — Livrarias Família Cristã
 * Design: Elegância Sacra Contemporânea
 * Card com hover elevation, imagem com zoom, badge de desconto
 */

import { useState } from "react";
import { Link } from "wouter";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";
import type { Product } from "@/lib/products";

interface ProductCardProps {
  product: Product;
  index?: number;
  onAddToCart?: () => void;
}

export default function ProductCard({ product, index = 0, onAddToCart }: ProductCardProps) {
  const mainImage = product.images[0] || "";
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);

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

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsAdding(true);
    addItem({
      id: product.id,
      handle: product.handle,
      title: product.title,
      price: product.price,
      image: mainImage,
    });
    toast.success("Adicionado ao carrinho!");
    if (onAddToCart) {
      setTimeout(() => onAddToCart(), 100);
    }
    setTimeout(() => setIsAdding(false), 300);
  };

  return (
    <Link href={`/produto/${product.handle}`}>
      <div
        className="product-card bg-white rounded-lg overflow-hidden border group"
        style={{
          borderColor: "oklch(0.9 0.01 90)",
          animationDelay: `${index * 0.05}s`,
        }}
      >
        {/* Imagem */}
        <div className="relative overflow-hidden bg-gray-50" style={{ aspectRatio: "1/1" }}>
          {product.discount && (
            <div className="discount-badge absolute top-2 left-2 z-10">
              {product.discount}
            </div>
          )}
          {mainImage ? (
            <img
              src={mainImage}
              alt={product.title}
              className="product-image w-full h-full object-contain p-2"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ background: "oklch(0.96 0.005 90)" }}>
              <span className="text-4xl">📖</span>
            </div>
          )}
        </div>

        {/* Informações */}
        <div className="p-3">
          <h3
            className="text-sm font-medium leading-tight mb-2 line-clamp-2 group-hover:opacity-80 transition-opacity"
            style={{ color: "oklch(0.2 0.01 30)", fontFamily: "'Lato', sans-serif", minHeight: "2.5rem" }}
          >
            {product.title}
          </h3>

          <div className="flex flex-col gap-0.5">
            {formattedCompare && (
              <span className="price-original">R$ {formattedCompare}</span>
            )}
            <span className="price-current">R$ {formattedPrice}</span>
          </div>

          <div className="flex gap-2 mt-3">
            <button
              className="flex-1 btn-primary py-2 px-4 rounded text-xs uppercase tracking-wider"
              onClick={(e) => {
                e.preventDefault();
                window.location.href = `/produto/${product.handle}`;
              }}
            >
              Ver Produto
            </button>
            <button
              onClick={handleAddToCart}
              disabled={isAdding}
              className="flex-1 py-2 px-4 rounded text-xs uppercase tracking-wider font-bold border transition-all hover:opacity-80 disabled:opacity-60 flex items-center justify-center gap-1"
              style={{
                borderColor: "oklch(0.35 0.12 15)",
                color: "oklch(0.35 0.12 15)",
                fontFamily: "'Lato', sans-serif",
              }}
              title="Adicionar ao carrinho"
            >
              <ShoppingCart className="w-3 h-3" />
              <span className="hidden sm:inline">+</span>
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
