/** wa.me deep link with a prefilled message. `number` is digits only, e.g. 97474746368. */
export function whatsappUrl(number: string, message?: string) {
  const digits = number.replace(/\D/g, "");
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function telUrl(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function mapsDirectionsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

/** Keyless Google Maps embed. */
export function mapsEmbedUrl(lat: number, lng: number, locale: string, zoom = 16) {
  return `https://maps.google.com/maps?q=${lat},${lng}&z=${zoom}&hl=${locale}&output=embed`;
}

/** "97474746368" → "+974 7474 6368" (Qatar numbers); other numbers just get a "+". */
export function formatWhatsappNumber(digits: string) {
  const d = digits.replace(/\D/g, "");
  const qa = /^974(\d{4})(\d{4})$/.exec(d);
  return qa ? `+974 ${qa[1]} ${qa[2]}` : `+${d}`;
}
