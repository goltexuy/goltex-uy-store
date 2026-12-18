// ./src/lib/meta-pixel.ts
// Meta pixel / conversion tracking helpers for Goltex.uy

export function trackMetaLead(params: {
  contentName: string;
  eventId: string;
}): void {
  if (typeof window === 'undefined') return;
  // Placeholder for Meta pixel / conversion API integration.
  // Wire to fbq('track', 'Lead', ...) or Conversions API when the pixel ID is configured.
  try {
    window.dispatchEvent(
      new CustomEvent('goltex-meta-lead', {
        detail: {
          content_name: params.contentName,
          event_id: params.eventId,
          timestamp: Date.now(),
        },
      })
    );
  } catch {
    // ignore
  }
}
