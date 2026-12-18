import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { CONTACT_EMAIL, LOGISTICS_AGENCIES } from '@/lib/commerce';
import { SORTEO_CONFIG } from '@/lib/sorteo';

export const metadata: Metadata = {
  title: 'Bases del sorteo Reyes 2027 | Goltex.uy',
  description:
    'Bases y condiciones del sorteo de Reyes 2027 por una camiseta deportiva a elección de Goltex.uy con envío gratis a todo Uruguay.',
  alternates: {
    canonical: '/sorteo/bases',
  },
  openGraph: {
    title: 'Bases del sorteo Reyes 2027 | Goltex.uy',
    description:
      'Bases y condiciones del sorteo de Reyes 2027 por una camiseta deportiva a elección de Goltex.uy.',
    url: 'https://goltexuy.vercel.app/sorteo/bases',
    siteName: 'Goltex.uy',
    locale: 'es_UY',
    type: 'website',
  },
};

export default function SorteoBasesPage() {
  return (
    <article className="max-w-3xl mx-auto pt-28 pb-16 px-4 sm:px-6 space-y-8 text-text-secondary leading-relaxed">
      <header className="space-y-3 border-b border-border-subtle pb-6">
        <Link
          href="/sorteo"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-container hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Volver al sorteo
        </Link>
        <p className="text-xs font-bold uppercase tracking-widest text-primary-container">
          Documento legal • Goltex.uy
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-text-primary leading-none text-balance">
          Bases del sorteo
        </h1>
        <p className="text-sm text-text-secondary">
          Bases y condiciones aplicables al sorteo oficial de Reyes 2027 de{' '}
          <Link href="/" className="text-primary-container hover:underline">
            https://goltexuy.vercel.app/
          </Link>
          .
        </p>
      </header>

      <section className="space-y-2.5">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          1. Organizador
        </h2>
        <p>
          Organiza <strong className="text-text-primary">Goltex.uy</strong>, tienda online de
          indumentaria deportiva de Uruguay (en adelante, &ldquo;el organizador&rdquo;).
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          2. Fechas
        </h2>
        <ul className="list-disc list-inside space-y-2">
          <li>
            <strong className="text-text-primary">Inscripciones:</strong> desde la publicación de
            esta página hasta el{' '}
            <strong className="text-text-primary">{SORTEO_CONFIG.closeLabel}</strong> (hora de
            Montevideo). Las inscripciones posteriores no participan.
          </li>
          <li>
            <strong className="text-text-primary">Sorteo:</strong>{' '}
            <strong className="text-text-primary">{SORTEO_CONFIG.drawDateLabel}</strong>. El
            ganador se comunica ese día en nuestra cuenta oficial de Instagram{' '}
            <a
              href={SORTEO_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-container hover:underline font-semibold"
            >
              {SORTEO_CONFIG.instagramHandle}
            </a>
            .
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          3. Premio
        </h2>
        <p>
          Una (1) camiseta deportiva a elección del catálogo vigente de Goltex.uy (Fútbol, Básquet o
          Retro, versión Jugador, Fan o Retro según disponibilidad de stock y talle, o por
          encargo), con un valor de venta de{' '}
          <strong className="text-text-primary">{SORTEO_CONFIG.prizeValueLabel}</strong>. El premio
          no es canjeable por dinero ni por otros bienes distintos al ofrecido. El envío es sin
          costo a cualquier punto de Uruguay ({LOGISTICS_AGENCIES.join(', ')} o cadetería/retiro en
          Montevideo); la dirección y el día de entrega se coordinan directamente con el ganador.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          4. Quiénes pueden participar
        </h2>
        <ul className="list-disc list-inside space-y-2">
          <li>Personas mayores de 18 años, residentes en la República Oriental del Uruguay.</li>
          <li>
            Una sola inscripción válida por persona (por email en la web o por cuenta de Instagram).
            Las inscripciones repetidas no suman chances adicionales.
          </li>
          <li>Se descartan las inscripciones con datos falsos o realizadas de forma automatizada.</li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          5. Participación gratuita
        </h2>
        <p>
          Participar es <strong className="text-text-primary">gratis y sin obligación de compra</strong>.
          Podés inscribirte completando el formulario web en{' '}
          <Link href="/sorteo" className="text-primary-container hover:underline">
            /sorteo
          </Link>{' '}
          (o desde la portada del sitio), o participando directamente en las publicaciones del sorteo
          en nuestra cuenta oficial de Instagram{' '}
          <a
            href={SORTEO_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-container hover:underline font-semibold"
          >
            {SORTEO_CONFIG.instagramHandle}
          </a>{' '}
          (comentarios y/o mensajes directos habilitados para la campaña). Todas las inscripciones
          válidas de ambos canales ingresan en la misma base del sorteo.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          6. Chances extra por compartir
        </h2>
        <p>
          Cada inscripción válida otorga una (1) chance. Después de inscribirte recibís un link
          personal: por cada persona que se inscriba válidamente con ese link sumás{' '}
          <strong className="text-text-primary">
            una chance extra, hasta {SORTEO_CONFIG.maxExtraChances}
          </strong>{' '}
          (como máximo {1 + SORTEO_CONFIG.maxExtraChances} chances por persona). No suman las
          inscripciones excluidas por no cumplir estas bases ni las que tengan el mismo número de
          WhatsApp que el tuyo. Si detectamos inscripciones falsas o creadas para manipular el
          conteo, el organizador podrá anularlas junto con las chances generadas.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          7. Cómo se sortea
        </h2>
        <p>
          El <strong className="text-text-primary">{SORTEO_CONFIG.drawShortLabel}</strong> se elige
          al azar un (1) ganador entre todas las chances de las inscripciones válidas mediante una
          herramienta de sorteo aleatorio, y se comunica en{' '}
          <a
            href={SORTEO_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-container hover:underline font-semibold"
          >
            {SORTEO_CONFIG.instagramHandle}
          </a>
          . También se seleccionan dos (2) suplentes, por si el ganador no cumple los requisitos o
          no responde dentro del plazo establecido.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          8. Contacto con el ganador y plazo para reclamar el premio
        </h2>
        <p>
          Contactamos al ganador por WhatsApp y por email (o por mensaje directo en Instagram si su
          participación se registró desde esa red social), dentro de las 48 horas posteriores al
          sorteo. El ganador dispone de{' '}
          <strong className="text-text-primary">7 días corridos</strong> desde ese contacto para
          responder, elegir su camiseta/talle y confirmar los datos de envío; si no lo hace, el
          premio pasa al primer suplente, y así sucesivamente.{' '}
          <strong className="text-text-primary">
            Nunca te vamos a pedir pagos, claves ni datos de tarjeta para entregarte el premio.
          </strong>
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          9. Datos personales
        </h2>
        <ul className="list-disc list-inside space-y-2">
          <li>
            Con tu nombre, email, WhatsApp y preferencia deportiva gestionamos el sorteo, contactamos
            al ganador y, conforme aceptaste en el formulario, te enviamos novedades, ingresos y
            promociones de Goltex.uy por email y WhatsApp.
          </li>
          <li>
            El responsable de los datos es el organizador. No los vendemos ni los cedemos a
            terceros.
          </li>
          <li>
            Podés solicitar acceso, rectificación o eliminación de tus datos, o dejar de recibir
            novedades, en cualquier momento escribiendo a{' '}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-primary-container hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
            . Para mensajes de WhatsApp alcanza con responder &ldquo;BAJA&rdquo;. Este tratamiento se
            rige por la Ley N.º 18.331 de Protección de Datos Personales de Uruguay y nuestra{' '}
            <Link href="/privacidad" className="text-primary-container hover:underline">
              Política de Privacidad
            </Link>
            .
          </li>
          <li>
            Para prevenir abusos guardamos un hash criptográfico irreversible de la dirección de
            conexión desde la que se realizó la inscripción, nunca la dirección IP en claro.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          10. Otros
        </h2>
        <ul className="list-disc list-inside space-y-2">
          <li>
            Instagram y Meta no patrocinan, avalan, administran ni están asociados de forma alguna a
            este sorteo.
          </li>
          <li>La participación implica la aceptación íntegra de estas bases y condiciones.</li>
        </ul>
      </section>

      <div className="pt-4">
        <Link
          href="/sorteo#participar"
          className="w-full sm:w-auto inline-flex items-center justify-center min-h-12 px-8 rounded-xl bg-primary-container hover:bg-primary text-on-primary-container font-bold text-base transition-colors"
        >
          Volver al sorteo y participar
        </Link>
      </div>
    </article>
  );
}
