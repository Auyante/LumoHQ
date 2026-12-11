import type { Metadata } from 'next';
import { DemosCatalog } from '@/components/ularion/DemosCatalog';

export const metadata: Metadata = {
  title: 'Catálogo de Demos y Casos Reales | Ularion Webs',
  description:
    'Explora ejemplos reales, demos interactivos para negocios locales, propuestas corporativas y planes médicos desarrollados por Ularion en formato bilingüe.',
  alternates: {
    canonical: '/demos',
  },
  openGraph: {
    title: 'Catálogo de Demos y Casos Reales | Ularion',
    description:
      'Ejemplos con identidad propia, demos interactivos cliente/dueño y propuestas por sector listas para probar.',
    url: 'https://ularion.com/demos',
    siteName: 'Ularion',
    images: [
      {
        url: '/images/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Catálogo de demos Ularion',
      },
    ],
    type: 'website',
  },
};

export default function DemosPage() {
  return <DemosCatalog />;
}
