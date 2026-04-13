/*
 * Contact — Livrarias Família Cristã
 * Design: Elegância Sacra Contemporânea
 */

import { Mail, Phone, MapPin, Clock } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Contact() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <div className="border-b" style={{ background: "oklch(0.97 0.005 90)", borderColor: "oklch(0.9 0.01 90)" }}>
        <div className="container py-3">
          <nav className="text-xs" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
            <span>Página inicial</span>
            <span className="mx-2">›</span>
            <span style={{ color: "oklch(0.18 0.08 15)", fontWeight: 600 }}>Contato</span>
          </nav>
        </div>
      </div>

      <main className="flex-1 container py-12">
        <h1
          className="text-3xl font-bold mb-2"
          style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
        >
          Fale Conosco
        </h1>
        <div className="gold-divider mb-8" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Informações */}
          <div className="flex flex-col gap-6">
            <p className="text-sm leading-relaxed" style={{ color: "oklch(0.35 0.01 30)", fontFamily: "'Lato', sans-serif" }}>
              Estamos aqui para ajudar! Entre em contato conosco para dúvidas sobre pedidos, produtos ou qualquer outra questão.
            </p>

            {[
              { icon: Mail, label: "E-mail", value: "contato@buscabusca.com.br" },
              { icon: Clock, label: "Horário de Atendimento", value: "Segunda a Sexta, 9h às 18h" },
              { icon: MapPin, label: "Localização", value: "Brasil" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: "oklch(0.35 0.12 15 / 0.1)" }}
                >
                  <Icon className="w-5 h-5" style={{ color: "oklch(0.35 0.12 15)" }} />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider mb-0.5" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
                    {label}
                  </div>
                  <div className="text-sm font-medium" style={{ color: "oklch(0.2 0.01 30)", fontFamily: "'Lato', sans-serif" }}>
                    {value}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Formulário */}
          <form className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1" style={{ color: "oklch(0.35 0.01 30)", fontFamily: "'Lato', sans-serif" }}>
                Nome
              </label>
              <input
                type="text"
                placeholder="Seu nome completo"
                className="w-full px-4 py-2.5 text-sm border rounded-lg outline-none focus:ring-2"
                style={{ borderColor: "oklch(0.9 0.01 90)", fontFamily: "'Lato', sans-serif" }}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1" style={{ color: "oklch(0.35 0.01 30)", fontFamily: "'Lato', sans-serif" }}>
                E-mail
              </label>
              <input
                type="email"
                placeholder="seu@email.com"
                className="w-full px-4 py-2.5 text-sm border rounded-lg outline-none focus:ring-2"
                style={{ borderColor: "oklch(0.9 0.01 90)", fontFamily: "'Lato', sans-serif" }}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1" style={{ color: "oklch(0.35 0.01 30)", fontFamily: "'Lato', sans-serif" }}>
                Mensagem
              </label>
              <textarea
                rows={5}
                placeholder="Escreva sua mensagem..."
                className="w-full px-4 py-2.5 text-sm border rounded-lg outline-none focus:ring-2 resize-none"
                style={{ borderColor: "oklch(0.9 0.01 90)", fontFamily: "'Lato', sans-serif" }}
              />
            </div>
            <button
              type="submit"
              className="btn-primary py-3 rounded-lg text-sm uppercase tracking-wider font-bold"
            >
              Enviar Mensagem
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
