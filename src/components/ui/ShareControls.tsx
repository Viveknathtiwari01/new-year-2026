import React, { useState } from 'react';
import { Check, Copy, RotateCcw, Share2, Sparkles } from 'lucide-react';
import {
  buildPersonalizedUrl,
  buildShareText,
  canUseNativeShare,
  copyToClipboard,
  getWhatsAppShareUrl,
} from '../../utils/sharing';

interface ShareControlsProps {
  recipientName: string;
  onReplay: () => void;
  onOpenPersonalize: () => void;
}

export const ShareControls: React.FC<ShareControlsProps> = ({
  recipientName,
  onReplay,
  onOpenPersonalize,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [copyFailed, setCopyFailed] = useState<boolean>(false);

  const shareUrl = buildPersonalizedUrl(recipientName);

  const handleCopy = async () => {
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopied(true);
      setCopyFailed(false);
      window.setTimeout(() => setCopied(false), 2600);
    } else {
      setCopyFailed(true);
      window.setTimeout(() => setCopyFailed(false), 3200);
    }
  };

  const handleShare = async () => {
    if (canUseNativeShare()) {
      try {
        await navigator.share({
          title: 'Hello, 2027 — Happy New Year',
          text: buildShareText(recipientName),
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed — do not show fake success
        return;
      }
    }
    window.open(getWhatsAppShareUrl(shareUrl, recipientName), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        <button type="button" onClick={onReplay} className="btn-luxury !px-5 !py-2.5">
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Replay Experience</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="btn-luxury btn-luxury-solid !px-5 !py-2.5"
        >
          <Share2 className="h-3.5 w-3.5" />
          <span>Share the Experience</span>
        </button>

        <button type="button" onClick={handleCopy} className="btn-luxury !px-5 !py-2.5">
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-warm-gold" />
              <span>Link Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Greeting Link</span>
            </>
          )}
        </button>

        <button type="button" onClick={onOpenPersonalize} className="btn-luxury !px-5 !py-2.5">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Personalize a Greeting</span>
        </button>
      </div>

      {copyFailed && (
        <p className="text-[11px] text-amber-300/90" role="alert">
          Unable to copy automatically — please copy the address from your browser bar.
        </p>
      )}
    </div>
  );
};
