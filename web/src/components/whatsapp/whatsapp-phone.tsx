import { formatPhoneDisplay } from '@/utils/form-fields';
import { whatsAppUrl } from '@/utils/phone';
import { cn } from '@/lib/utils';
import { WhatsAppIcon } from './whatsapp-icon';

/** The phone number, opening a WhatsApp chat with it; plain text when it can't be a WhatsApp number. */
export function WhatsAppPhone({
  phone,
  className,
}: {
  phone: string;
  className?: string;
}) {
  const url = whatsAppUrl(phone);
  const display = formatPhoneDisplay(phone);
  if (!url) return <span className={className}>{display}</span>;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title="Conversar no WhatsApp"
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap hover:underline',
        className,
      )}
    >
      <WhatsAppIcon className="size-4 shrink-0 text-[#25D366]" />
      {display}
      <span className="sr-only"> (abre o WhatsApp)</span>
    </a>
  );
}
