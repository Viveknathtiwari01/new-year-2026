import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Link2, Share2, Sparkles, X } from 'lucide-react';
import {
  buildPersonalizedUrl,
  copyToClipboard,
  getWhatsAppShareUrl,
  MAX_RECIPIENT_NAME_LENGTH,
  sanitizeRecipientName,
} from '../../utils/sharing';

interface PersonalizeModalProps {
  isOpen: boolean;
  initialName: string;
  onClose: () => void;
  onApplyName?: (name: string) => void;
}

export const PersonalizeModal: React.FC<PersonalizeModalProps> = ({
  isOpen,
  initialName,
  onClose,
  onApplyName,
}) => {
  const [nameInput, setNameInput] = useState<string>(initialName);
  const [copied, setCopied] = useState<boolean>(false);
  const [copyError, setCopyError] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setNameInput(initialName);
      setCopied(false);
      setCopyError(false);
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [initialName, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cleanName = sanitizeRecipientName(nameInput);
  const previewLink = buildPersonalizedUrl(cleanName);
  const whatsappUrl = getWhatsAppShareUrl(previewLink, cleanName);

  const handleCopy = async () => {
    const ok = await copyToClipboard(previewLink);
    if (ok) {
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 2600);
    } else {
      setCopyError(true);
    }
  };

  const handleApply = () => {
    onApplyName?.(cleanName);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="personalize-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-2xl border border-warm-gold/25 bg-[#0e1116]/95 p-6 shadow-2xl shadow-black/70 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close personalization dialog"
          className="absolute right-4 top-4 rounded-full p-2 text-pearl/55 transition-colors hover:bg-white/5 hover:text-pearl"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-champagne">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Personalize a Greeting</span>
        </div>

        <h2
          id="personalize-modal-title"
          className="mt-2 font-serif text-2xl font-normal text-pearl sm:text-3xl"
        >
          Craft a personal link
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-pearl/60">
          Enter someone’s name to generate a custom URL that greets them by name across the experience.
        </p>

        <div className="mt-6">
          <label
            htmlFor="recipient-name-input"
            className="block text-[10px] uppercase tracking-[0.24em] text-warm-gold/75"
          >
            Recipient Name
          </label>
          <input
            ref={inputRef}
            id="recipient-name-input"
            type="text"
            value={nameInput}
            maxLength={MAX_RECIPIENT_NAME_LENGTH}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="e.g. Rahul, Priya, Everyone"
            className="mt-2 w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-pearl placeholder:text-pearl/30 transition-colors focus:border-champagne/70 focus:outline-none"
          />
        </div>

        <div className="mt-5 rounded-xl border border-warm-gold/15 bg-white/[0.025] p-4">
          <span className="block text-[9px] uppercase tracking-[0.26em] text-pearl/45">
            Live Greeting Preview
          </span>
          <p className="mt-1.5 font-serif text-lg text-warm-gold">
            {cleanName ? `Happy New Year, ${cleanName}!` : 'Happy New Year 2027!'}
          </p>
          <p className="mt-1 text-xs text-pearl/65">
            {cleanName
              ? `${cleanName}, may the year ahead be greater than everything you've ever imagined.`
              : "May the year ahead be greater than everything you've ever imagined."}
          </p>
        </div>

        <div className="mt-5 flex items-center gap-2 rounded-xl border border-white/10 bg-black/50 px-3 py-2.5">
          <Link2 className="h-3.5 w-3.5 shrink-0 text-champagne/80" />
          <span className="truncate font-mono text-[11px] text-pearl/70" title={previewLink}>
            {previewLink}
          </span>
        </div>

        {copyError && (
          <p className="mt-2 text-[11px] text-amber-300/90">
            Could not copy automatically. Please select and copy the link above.
          </p>
        )}

        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleCopy}
            className="btn-luxury !w-full !px-4 !py-3"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-warm-gold" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-luxury btn-luxury-solid !w-full !px-4 !py-3"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>
        </div>

        {onApplyName && (
          <button
            type="button"
            onClick={handleApply}
            className="mt-3 w-full py-2 text-[11px] uppercase tracking-[0.22em] text-pearl/55 transition-colors hover:text-warm-gold"
          >
            Preview for {cleanName || 'Everyone'}
          </button>
        )}
      </div>
    </div>
  );
};
