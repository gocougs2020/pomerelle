/** tel: links from a display number like "(208) 673-5599". */
export const telHref = (display: string) => `tel:+1${display.replace(/\D/g, "").replace(/^1/, "")}`;

export const directionsHref = (street: string, city: string, region: string, postalCode: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Pomerelle Mountain Resort, ${street}, ${city}, ${region} ${postalCode}`)}`;
