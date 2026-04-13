/*
 * Footer — Livrarias Família Cristã
 * Design: Elegância Sacra Contemporânea
 */

import { Link } from "wouter";
import { BookOpen, Mail, Truck, Shield, PhoneCall, Eye } from "lucide-react";

export default function Footer() {
  return (
    <footer style={{ background: "oklch(0.12 0.06 15)" }}>
      {/* Benefícios */}
      <div className="border-b" style={{ borderColor: "oklch(0.22 0.06 15)" }}>
        <div className="container py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Truck, title: "Frete grátis", desc: "Para todo o Brasil" },
              { icon: Eye, title: "Pedido monitorado", desc: "Rastreamento em tempo real" },
              { icon: PhoneCall, title: "Atendimento", desc: "SAC disponível" },
              { icon: Shield, title: "Compra segura", desc: "Pagamento protegido" },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "oklch(0.75 0.12 75 / 0.15)" }}>
                  <Icon className="w-5 h-5" style={{ color: "oklch(0.75 0.12 75)" }} />
                </div>
                <div>
                  <div className="text-sm font-bold" style={{ color: "oklch(0.98 0.005 90)", fontFamily: "'Lato', sans-serif" }}>{title}</div>
                  <div className="text-xs mt-0.5" style={{ color: "oklch(0.65 0.02 30)" }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="container py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo e descrição */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "oklch(0.75 0.12 75)" }}>
                <BookOpen className="w-4 h-4" style={{ color: "oklch(0.12 0.06 15)" }} />
              </div>
              <span className="font-bold text-sm" style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.98 0.005 90)" }}>
                Livrarias Família Cristã
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "oklch(0.65 0.02 30)" }}>
              Sua loja de Bíblias e livros cristãos com os melhores preços e qualidade garantida.
            </p>
          </div>

          {/* Menu */}
          <div>
            <h4 className="text-xs font-bold uppercase mb-3" style={{ color: "oklch(0.75 0.12 75)", letterSpacing: "0.15em", fontFamily: "'Lato', sans-serif" }}>
              Menu Principal
            </h4>
            <div className="flex flex-col gap-2">
              {[["Início", "/"], ["Catálogo", "/catalogo"], ["Contato", "/contato"]].map(([label, href]) => (
                <Link key={href} href={href} className="text-sm transition-colors hover:opacity-80" style={{ color: "oklch(0.75 0.02 30)" }}>
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contato */}
          <div>
            <h4 className="text-xs font-bold uppercase mb-3" style={{ color: "oklch(0.75 0.12 75)", letterSpacing: "0.15em", fontFamily: "'Lato', sans-serif" }}>
              Central de Atendimento
            </h4>
            <div className="flex items-center gap-2 text-sm" style={{ color: "oklch(0.75 0.02 30)" }}>
              <Mail className="w-4 h-4 flex-shrink-0" style={{ color: "oklch(0.75 0.12 75)" }} />
              <span>contato@buscabusca.com.br</span>
            </div>
          </div>
        </div>

        <div className="gold-divider my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs" style={{ color: "oklch(0.5 0.02 30)" }}>
          <span>© 2025 Livrarias Família Cristã. Todos os direitos reservados.</span>
          <span>CNPJ: 00.000.000/0001-00</span>
        </div>
      </div>
    </footer>
  );
}
