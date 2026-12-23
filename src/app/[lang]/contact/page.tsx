import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/content";
import { LegalShell } from "@/components/landing/LegalShell";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const title = lang === "es" ? "Contacto — Terminal Sync" : "Contact — Terminal Sync";
  const description =
    lang === "es"
      ? "Datos de contacto de TerminalSync: entidad responsable, domicilio y canales oficiales por correo."
      : "TerminalSync contact details: responsible entity, mailing address, and official email channels.";
  return {
    title,
    description,
    alternates: {
      canonical: `https://terminalsync.ai/${lang}/contact`,
      languages: {
        es: "https://terminalsync.ai/es/contact",
        en: "https://terminalsync.ai/en/contact",
      },
    },
  };
}

export async function generateStaticParams() {
  return [{ lang: "es" }, { lang: "en" }];
}

export default async function ContactPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  if (lang === "es") {
    return (
      <LegalShell
        lang="es"
        title="Contacto de Terminal Sync"
        subtitle="Quiénes somos, dónde estamos y los canales oficiales para escribirnos."
      >
        <h2>Quiénes somos</h2>
        <p>
          TerminalSync es operada por <strong>Marca E-Commerce LLC</strong>, sociedad constituida
          en el estado de Florida, Estados Unidos.
        </p>

        <h2>Domicilio</h2>
        <p>
          Marca E-Commerce LLC
          <br />
          8614 W State Rd 84, Davie, FL 33324-4558
          <br />
          Estados Unidos
        </p>

        <h2>Canales oficiales</h2>
        <p>Todos los canales oficiales de Terminal Sync son direcciones de correo en el dominio terminalsync.ai:</p>
        <ul>
          <li>
            Consultas generales y ventas:{" "}
            <a href="mailto:hola@terminalsync.ai">hola@terminalsync.ai</a>
          </li>
          <li>
            Soporte técnico, cuenta y facturación:{" "}
            <a href="mailto:support@terminalsync.ai">support@terminalsync.ai</a>
          </li>
          <li>
            Privacidad y datos personales:{" "}
            <a href="mailto:privacy@terminalsync.ai">privacy@terminalsync.ai</a>
          </li>
          <li>
            Reportes de seguridad:{" "}
            <a href="mailto:security@terminalsync.ai">security@terminalsync.ai</a>
          </li>
          <li>
            Asuntos legales:{" "}
            <a href="mailto:legal@terminalsync.ai">legal@terminalsync.ai</a>
          </li>
        </ul>

        <h2>Antes de escribir</h2>
        <p>
          Para problemas técnicos, revisá primero la{" "}
          <a href="/es/support">página de soporte</a>, que indica qué información incluir para
          resolver más rápido. No envíes contraseñas, códigos de verificación, claves API ni
          números completos de tarjeta: nunca te los vamos a pedir por correo.
        </p>
      </LegalShell>
    );
  }

  return (
    <LegalShell
      lang="en"
      title="Contact Terminal Sync"
      subtitle="Who we are, where we are, and the official channels to reach us."
    >
      <h2>Who we are</h2>
      <p>
        TerminalSync is operated by <strong>Marca E-Commerce LLC</strong>, a company incorporated
        in the state of Florida, United States.
      </p>

      <h2>Mailing address</h2>
      <p>
        Marca E-Commerce LLC
        <br />
        8614 W State Rd 84, Davie, FL 33324-4558
        <br />
        United States
      </p>

      <h2>Official channels</h2>
      <p>All official Terminal Sync channels are email addresses on the terminalsync.ai domain:</p>
      <ul>
        <li>
          General inquiries and sales:{" "}
          <a href="mailto:hola@terminalsync.ai">hola@terminalsync.ai</a>
        </li>
        <li>
          Technical support, account and billing:{" "}
          <a href="mailto:support@terminalsync.ai">support@terminalsync.ai</a>
        </li>
        <li>
          Privacy and personal data:{" "}
          <a href="mailto:privacy@terminalsync.ai">privacy@terminalsync.ai</a>
        </li>
        <li>
          Security reports:{" "}
          <a href="mailto:security@terminalsync.ai">security@terminalsync.ai</a>
        </li>
        <li>
          Legal matters:{" "}
          <a href="mailto:legal@terminalsync.ai">legal@terminalsync.ai</a>
        </li>
      </ul>

      <h2>Before you write</h2>
      <p>
        For technical issues, check the <a href="/en/support">support page</a> first, which lists
        what to include so we can resolve faster. Do not send passwords, verification codes, API
        keys, or full card numbers — we will never ask for those by email.
      </p>
    </LegalShell>
  );
}
