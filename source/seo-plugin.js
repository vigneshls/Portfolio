// Injects meta tags and JSON-LD at build time. Facts come from the master info document only.
export default function seo() {
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Vignesh L.S.',
    jobTitle: 'Assistant Professor and Head, Faculty of Computing',
    worksFor: {
      '@type': 'CollegeOrUniversity',
      name: 'Nadar Saraswathi College of Engineering and Technology (NSCET), Theni',
    },
    address: { '@type': 'PostalAddress', addressLocality: 'Theni', addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'Anna University, Chennai' },
      { '@type': 'CollegeOrUniversity', name: 'Anna University of Technology, Madurai' },
    ],
    knowsAbout: ['Post-quantum cryptography', 'Quantum computing', 'Medical AI', 'Cloud and distributed systems'],
    sameAs: ['https://github.com/vigneshls', 'https://orcid.org/0000-0003-3084-4821', 'https://lsisreviving.weebly.com'],
  }
  const desc =
    'Vignesh L.S. - Academic and research portfolio. Assistant Professor and Head of the Faculty of Computing at NSCET, Theni. Ph.D. scholar in quantum computing and post-quantum cryptography. Led and mentored the design of institutional software platforms.'
  return {
    name: 'seo-inject',
    transformIndexHtml(html) {
      const tags = `
    <meta name="description" content="${desc}" />
    <meta property="og:title" content="Vignesh L.S. | Academic and Research Portfolio" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:type" content="profile" />
    <script type="application/ld+json">${JSON.stringify(person)}</script>`
      return html.replace('</head>', `${tags}\n  </head>`)
    },
  }
}
