import { ArrowRight, TrendingUp, Users, Gift } from "lucide-react";
import Link from "next/link";

export function AffiliatePromoSection() {
  return (
    <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Gana dinero recomendando Terminal Sync
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Únete a nuestro programa de afiliados y obtén <strong>30% de comisión recurrente</strong> por cada suscripción que refierces.
            </p>

            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold">Comisión Recurrente</h4>
                  <p className="text-sm text-blue-100">
                    30% cada mes, mientras tus referidos sigan suscritos
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold">Sin Límite de Referrals</h4>
                  <p className="text-sm text-blue-100">
                    Refiere cuantos quieras. Tu ingreso crece exponencialmente
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Gift className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold">Pago Automático</h4>
                  <p className="text-sm text-blue-100">
                    Recibe pagos vía Stripe directamente
                  </p>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <Link
              href="/affiliate"
              className="inline-flex items-center gap-2 bg-white text-blue-600 font-bold px-8 py-4 rounded-lg hover:bg-blue-50 transition text-lg"
            >
              Comenzar a ganar
              <ArrowRight size={20} />
            </Link>
          </div>

          {/* Right: Earnings Example */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
            <h3 className="text-2xl font-bold mb-6">Ejemplo de Ganancias</h3>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-semibold">Mes 1</span>
                  <span className="text-lg font-bold">$291/mes</span>
                </div>
                <div className="bg-white/20 rounded-lg p-3 text-sm">
                  <p>10 clientes × $97/mes × 30% = $291</p>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-semibold">Mes 3</span>
                  <span className="text-lg font-bold">$873/mes</span>
                </div>
                <div className="bg-white/20 rounded-lg p-3 text-sm">
                  <p>30 clientes × $97/mes × 30% = $873</p>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-semibold">Mes 6+</span>
                  <span className="text-lg font-bold">$1,455/mes</span>
                </div>
                <div className="bg-white/20 rounded-lg p-3 text-sm">
                  <p>50 clientes × $97/mes × 30% = $1,455</p>
                </div>
              </div>

              <div className="border-t border-white/20 pt-4 mt-4">
                <p className="text-xs text-blue-100">
                  * Basado en clientes Starter. Pro genera más.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
