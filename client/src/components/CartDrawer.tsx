/*
 * CartDrawer — Livrarias Família Cristã
 * Drawer lateral elegante que abre automaticamente ao adicionar produtos
 * Design moderno inspirado em e-commerces premium
 */

import { useState, useEffect } from "react";
import { Link } from "wouter";
import { X, Plus, Minus, Trash2, ShoppingCart, ArrowLeft } from "lucide-react";
import { useCart } from "@/contexts/CartContext";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, removeItem, updateQuantity, clearCart, total, itemCount } = useCart();
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black z-40 transition-opacity duration-300 ${
          isAnimating ? "opacity-40" : "opacity-0"
        }`}
        onClick={onClose}
      />

      {/* Drawer Lateral */}
      <div
        className={`fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-white shadow-2xl z-50 flex flex-col overflow-hidden transition-transform duration-300 ${
          isAnimating ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ background: "oklch(0.98 0.005 90)" }}
      >
        {/* Header com Logo/Título */}
        <div
          className="flex items-center justify-between p-6 border-b"
          style={{ borderColor: "oklch(0.9 0.01 90)" }}
        >
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-6 h-6" style={{ color: "oklch(0.35 0.12 15)" }} />
            <h2
              className="text-xl font-bold"
              style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
            >
              Seu Carrinho
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            style={{ color: "oklch(0.35 0.12 15)" }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Conteúdo */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-6">
            <ShoppingCart className="w-16 h-16 opacity-20" style={{ color: "oklch(0.35 0.12 15)" }} />
            <p className="text-center text-sm" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
              Seu carrinho está vazio
            </p>
            <Link href="/catalogo">
              <button
                className="btn-primary px-6 py-2 rounded-lg text-sm uppercase tracking-wider font-bold"
                onClick={onClose}
              >
                Continuar Comprando
              </button>
            </Link>
          </div>
        ) : (
          <>
            {/* Aviso/Promoção (opcional) */}
            <div
              className="mx-4 mt-4 p-3 rounded-lg border-l-4 flex gap-2"
              style={{
                borderColor: "oklch(0.35 0.12 15)",
                background: "oklch(0.97 0.01 60)",
              }}
            >
              <span style={{ color: "oklch(0.35 0.12 15)", fontSize: "14px", fontFamily: "'Lato', sans-serif" }}>
                ✓ Frete grátis para todo Brasil
              </span>
            </div>

            {/* Lista de itens com scroll */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 p-3 rounded-lg border transition-all hover:shadow-md"
                  style={{ borderColor: "oklch(0.9 0.01 90)", background: "oklch(0.99 0.005 90)" }}
                >
                  {/* Imagem */}
                  <div className="relative">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-20 h-20 object-contain rounded"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3
                      className="text-xs font-semibold line-clamp-2 mb-1"
                      style={{ color: "oklch(0.2 0.01 30)", fontFamily: "'Lato', sans-serif" }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="text-sm font-bold mb-2"
                      style={{ color: "oklch(0.35 0.12 15)", fontFamily: "'Lato', sans-serif" }}
                    >
                      R$ {parseFloat(item.price).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </p>

                    {/* Controles de Quantidade */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        className="p-1 rounded hover:bg-gray-200 transition-colors"
                        style={{ color: "oklch(0.35 0.12 15)" }}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span
                        className="w-8 text-center text-sm font-bold"
                        style={{ color: "oklch(0.2 0.01 30)" }}
                      >
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 rounded hover:bg-gray-200 transition-colors"
                        style={{ color: "oklch(0.35 0.12 15)" }}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="ml-auto p-1 rounded hover:bg-red-50 transition-colors"
                        style={{ color: "oklch(0.55 0.02 30)" }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Resumo do Pedido */}
            <div
              className="border-t p-6 space-y-4"
              style={{ borderColor: "oklch(0.9 0.01 90)" }}
            >
              {/* Linhas de resumo */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
                  <span>Subtotal ({itemCount} {itemCount === 1 ? "item" : "itens"}):</span>
                  <span style={{ color: "oklch(0.2 0.01 30)", fontWeight: "600" }}>
                    R$ {total}
                  </span>
                </div>
                <div className="flex justify-between" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
                  <span>Frete:</span>
                  <span style={{ color: "oklch(0.35 0.12 15)", fontWeight: "600" }}>Grátis</span>
                </div>
              </div>

              {/* Total */}
              <div
                className="flex justify-between items-baseline pt-4 border-t"
                style={{ borderColor: "oklch(0.9 0.01 90)" }}
              >
                <span style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif", fontSize: "14px" }}>
                  Total:
                </span>
                <span
                  className="text-3xl font-black"
                  style={{ color: "oklch(0.35 0.12 15)", fontFamily: "'Lato', sans-serif" }}
                >
                  R$ {total}
                </span>
              </div>

              {/* Botões */}
              <div className="space-y-3 pt-2">
                <Link href="/checkout">
                  <button
                    className="btn-primary w-full py-3 rounded-lg text-sm uppercase tracking-wider font-bold transition-all hover:shadow-lg"
                    onClick={onClose}
                  >
                    Finalizar Compra
                  </button>
                </Link>
                <Link href="/catalogo">
                  <button
                    className="w-full py-3 rounded-lg text-sm uppercase tracking-wider font-bold border-2 flex items-center justify-center gap-2 transition-all hover:bg-gray-50"
                    style={{
                      borderColor: "oklch(0.35 0.12 15)",
                      color: "oklch(0.35 0.12 15)",
                      fontFamily: "'Lato', sans-serif",
                    }}
                    onClick={onClose}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Continuar Comprando
                  </button>
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
