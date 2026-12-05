'use client';

import { useCart } from './CartContext';
import { WhatsAppIcon } from '@/components/common/Icons';
import { buildWhatsAppUrl } from '@/lib/offers';

export default function WhatsAppContact({
  variant = 'button',
  className = '',
  label = 'تواصل معنا عبر واتساب',
}) {
  const { settings } = useCart();
  const href =
    settings?.whatsappUrl ||
    buildWhatsAppUrl(settings?.whatsappPhone || '');

  if (!href) return null;

  if (variant === 'footer') {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        style={{ color: '#25d366', fontWeight: 500 }}
      >
        <WhatsAppIcon size={17} />
        <span>{label}</span>
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      <span
        style={{
          width: 26,
          height: 26,
          borderRadius: '9999px',
          backgroundColor: '#25d366',
          color: '#ffffff',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <WhatsAppIcon size={15} />
      </span>
      <span>{label}</span>
    </a>
  );
}
