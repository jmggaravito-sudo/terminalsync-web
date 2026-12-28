import { ArrowRight, TrendingUp, Users, Gift } from "lucide-react";
import Link from "next/link";
import type { Dict } from "@/content";
import type { Locale } from "@/content";

interface Props {
  dict?: Dict;
  lang?: Locale;
}

const DEFAULT_COPY = {
  es: {
    title: "Gana dinero recomendando Terminal Sync",
    subtitle: "30% de comisión recurrente por cada suscripción que refieras.",
    benefit1Title: "Comisión Recurrente",
    benefit1Body: "30% cada mes, mientras tus referidos sigan suscritos",
    benefit2Title: "Sin límite de referidos",
    benefit2Body: "Refiere cuantos quieras",
    benefit3Title: "Pago mensual",
    benefit3Body: "En los primeros 10 días de cada mes, desde $50 acumulados",
    cta: "Comenzar a ganar",
    earningsTitle: "Ejemplo de Ganancias",
    month1: "10 clientes",
    month1Value: "$102/mes",
    month1Calc: "10 clientes × $34/mes × 30% = $102",
    month3: "30 clientes",
    month3Value: "$306/mes",
    month3Calc: "30 clientes × $34/mes × 30% = $306",
    month6: "50 clientes",
    month6Value: "$510/mes",
    month6Calc: "50 clientes × $34/mes × 30% = $510",
    disclaimer: "* Con clientes en Pro, de $34 al mes, durante ese mes. No es una promesa de ingresos.",
  },
  en: {
    title: "Earn money recommending Terminal Sync",
    subtitle: "30% recurring commission for every subscription you refer.",
    benefit1Title: "Recurring Commission",
    benefit1Body: "30% each month, as long as your referrals stay subscribed",
    benefit2Title: "Unlimited Referrals",
    benefit2Body: "Refer as many as you want",
    benefit3Title: "Monthly payouts",
    benefit3Body: "Within the first 10 days of each month, from $50 accumulated",
    cta: "Start earning",
    earningsTitle: "Earnings Example",
    month1: "10 customers",
    month1Value: "$102/month",
    month1Calc: "10 clients × $34/month × 30% = $102",
    month3: "30 customers",
    month3Value: "$306/month",
    month3Calc: "30 clients × $34/month × 30% = $306",
    month6: "50 customers",
    month6Value: "$510/month",
    month6Calc: "50 clients × $34/month × 30% = $510",
    disclaimer: "* With customers on Pro at $34 a month, for that month. Not an income guarantee.",
  },
};

type AffiliateCopy = (typeof DEFAULT_COPY)["es"];

export function AffiliatePromoSection({ dict, lang = "es" }: Props) {
  const landingCopy = dict?.landingB as { affiliate?: AffiliateCopy } | undefined;
  const copy = landingCopy?.affiliate || DEFAULT_COPY[lang];

  return (
    <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              {copy.title}
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              <strong>{copy.subtitle}</strong>
            </p>

            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold">{copy.benefit1Title}</h4>
                  <p className="text-sm text-blue-100">{copy.benefit1Body}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold">{copy.benefit2Title}</h4>
                  <p className="text-sm text-blue-100">{copy.benefit2Body}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Gift className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold">{copy.benefit3Title}</h4>
                  <p className="text-sm text-blue-100">{copy.benefit3Body}</p>
                </div>
              </div>
            </div>

            <Link
              href={`/${lang}/affiliate`}
              className="inline-flex items-center gap-2 bg-white text-blue-600 font-bold px-8 py-4 rounded-lg hover:bg-blue-50 transition text-lg"
            >
              {copy.cta}
              <ArrowRight size={20} />
            </Link>
          </div>

          {/* Right: Earnings Example */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
            <h3 className="text-2xl font-bold mb-6">{copy.earningsTitle}</h3>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-semibold">{copy.month1}</span>
                  <span className="text-lg font-bold">{copy.month1Value}</span>
                </div>
                <div className="bg-white/20 rounded-lg p-3 text-sm">
                  <p>{copy.month1Calc}</p>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-semibold">{copy.month3}</span>
                  <span className="text-lg font-bold">{copy.month3Value}</span>
                </div>
                <div className="bg-white/20 rounded-lg p-3 text-sm">
                  <p>{copy.month3Calc}</p>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-semibold">{copy.month6}</span>
                  <span className="text-lg font-bold">{copy.month6Value}</span>
                </div>
                <div className="bg-white/20 rounded-lg p-3 text-sm">
                  <p>{copy.month6Calc}</p>
                </div>
              </div>

              <div className="border-t border-white/20 pt-4 mt-4">
                <p className="text-xs text-blue-100">{copy.disclaimer}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
