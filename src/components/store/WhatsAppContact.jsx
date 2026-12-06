'use client';

import { useCart } from './CartContext';
import { useLanguage } from '@/components/common/LanguageContext';
import { WhatsAppIcon } from '@/components/common/Icons';
import { buildWhatsAppUrl } from '@/lib/offers';

export default function WhatsAppContact({
  variant = 'button',
  className = '',
  label,
}) {
  const { settings } = useCart();
  const { t } = useLanguage();
  const resolvedLabel = label || t.footer.whatsapp;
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
        <span>{resolvedLabel}</span>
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
          backgroundColor: 'rgba(74, 165, 112, 0.2)',
          border: '1px solid rgba(116, 198, 148, 0.38)',
          color: '#7cc79a',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <WhatsAppIcon size={15} />
      </span>
      <span>{resolvedLabel}</span>
    </a>
  );
}
