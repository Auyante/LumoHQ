import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/api/',
          '/login',
          '/portal',
          '/checkout',
          '/diagnostico/',
          '/propuesta/',
          '/demos/iamexsa',
          '/demos/cardiolandaeta-integral',
          '/demos/cardiolandaeta-profesional',
          '/demos/cardiolandaeta-esencial',
        ],
      },
    ],
    sitemap: 'https://ularion.com/sitemap.xml',
  };
}
