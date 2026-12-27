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
    benefit2Title: "Sin Límite de Referrals",
    benefit2Body: "Refiere cuantos quieras. Tu ingreso crece exponencialmente",
    benefit3Title: "Pago Automático",
    benefit3Body: "Recibe pagos vía Stripe directamente",
    cta: "Comenzar a ganar",
    earningsTitle: "Ejemplo de Ganancias",
    month1: "Mes 1",
    month1Value: "$291/mes",
    month1Calc: "10 clientes × $97/mes × 30% = $291",
    month3: "Mes 3",
    month3Value: "$873/mes",
    month3Calc: "30 clientes × $97/mes × 30% = $873",
    month6: "Mes 6+",
    month6Value: "$1,455/mes",
    month6Calc: "50 clientes × $97/mes × 30% = $1,455",
    disclaimer: "* Basado en clientes Starter. Pro genera más.",
  },
  en: {
    title: "Earn money recommending Terminal Sync",
    subtitle: "30% recurring commission for every subscription you refer.",
    benefit1Title: "Recurring Commission",
    benefit1Body: "30% each month, as long as your referrals stay subscribed",
    benefit2Title: "Unlimited Referrals",
    benefit2Body: "Refer as many as you want. Your earnings grow exponentially",
    benefit3Title: "Automatic Payouts",
    benefit3Body: "Receive payments via Stripe directly",
    cta: "Start earning",
    earningsTitle: "Earnings Example",
    month1: "Month 1",
    month1Value: "$291/month",
    month1Calc: "10 clients × $97/month × 30% = $291",
    month3: "Month 3",
    month3Value: "$873/month",
    month3Calc: "30 clients × $97/month × 30% = $873",
    month6: "Month 6+",
    month6Value: "$1,455/month",
    month6Calc: "50 clients × $97/month × 30% = $1,455",
    disclaimer: "* Based on Starter clients. Pro generates more.",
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
