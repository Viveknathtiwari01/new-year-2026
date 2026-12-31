import { useCallback, useEffect, useState } from 'react';
import {
  buildPersonalizedUrl,
  sanitizeRecipientName,
} from '../utils/sharing';

export function usePersonalization() {
  const [recipientName, setRecipientNameState] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    return sanitizeRecipientName(params.get('name'));
  });

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      setRecipientNameState(sanitizeRecipientName(params.get('name')));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const setRecipientName = useCallback((name: string) => {
    const clean = sanitizeRecipientName(name);
    setRecipientNameState(clean);
    const nextUrl = buildPersonalizedUrl(clean);
    window.history.replaceState({}, '', nextUrl);
  }, []);

  return {
    recipientName,
    hasName: recipientName.length > 0,
    setRecipientName,
  };
}
