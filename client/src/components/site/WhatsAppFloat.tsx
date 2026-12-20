export function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.04 3C9.44 3 4.08 8.36 4.08 14.96c0 2.11.55 4.16 1.6 5.98L4 29l8.24-1.62c1.76.96 3.74 1.47 5.76 1.47h.01c6.6 0 11.96-5.36 11.96-11.96C29.97 8.36 24.64 3 16.04 3zm0 21.84h-.01c-1.8 0-3.56-.48-5.1-1.4l-.37-.22-3.79.74.76-3.7-.24-.38a9.9 9.9 0 01-1.52-5.28c0-5.49 4.47-9.95 9.96-9.95 2.66 0 5.16 1.04 7.04 2.92a9.9 9.9 0 012.92 7.04c0 5.49-4.47 9.95-9.95 9.95zm5.46-7.45c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.09 3.19 5.06 4.47.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z" />
    </svg>
  );
}

export function WhatsAppFloat({
  whatsapp,
  businessName,
}: {
  whatsapp?: string;
  businessName?: string;
}) {
  if (!whatsapp) return null;
  const number = whatsapp.replace(/[^\d]/g, "");
  const message = encodeURIComponent(
    `Hi ${businessName || "SecureView"}, I'd like to know more about your CCTV solutions.`
  );

  return (
    <a
      href={`https://wa.me/${number}?text=${message}`}
      target="_blank"
      rel="noreferrer noopener"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-3 print:hidden"
    >
      <span className="pointer-events-none hidden translate-x-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-navy opacity-0 shadow-card transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:block">
        Chat on WhatsApp
      </span>
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-float transition-transform duration-200 hover:scale-105">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/30" />
        <WhatsAppIcon className="relative h-7 w-7" />
      </span>
    </a>
  );
}
