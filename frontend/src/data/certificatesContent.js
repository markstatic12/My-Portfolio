// Certificates inside the laptop. These are placeholders: replace each with
// a real certificate (title, issuer, year, an image of it, and the
// credential link if there is one) or delete it.
export const certificates = [1, 2, 3].map((n) => ({
  id: `certificate-${n}`,
  title: 'Certificate title',
  issuer: 'Issuing organization',
  year: 'Year',
  image: `/images/placeholders/certificates/certificate-${n}.webp`,
  link: null,
  placeholder: true,
}))
