/** Inert until explicitly injected into runNativeCompanion. No callable selects this transport in milestone 1.
 * Demo previews always use the scripted provider. A real call requires separate paid-evaluation authorization.
 */
import { NATIVE_LIMITS, NativeProvider } from './native-companion';

export function nativeResponsesTransport(apiKey: string, send: typeof fetch = fetch): NativeProvider {
  return async (body, signal) => {
    const serialized = JSON.stringify(body);
    if (!apiKey.trim() || signal.aborted || Buffer.byteLength(serialized) > NATIVE_LIMITS.requestBytes) return null;
    let response: Response | undefined;
    try {
      response = await send('https://api.openai.com/v1/responses', { method: 'POST', redirect: 'error', signal,
        headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' }, body: serialized });
      if (!response.ok) { await response.body?.cancel(); return null; }
      const reader = response.body?.getReader();
      if (!reader) return null;
      // Same bounded-reader pattern as the existing explanation transport. Never call unbounded response.text().
      const decoder = new TextDecoder('utf-8', { fatal: true });
      let text = '', bytes = 0;
      try {
        for (;;) {
          if (signal.aborted) return null;
          const { done, value } = await reader.read();
          if (done) break;
          bytes += value.byteLength;
          if (bytes > NATIVE_LIMITS.responseBytes) return null;
          text += decoder.decode(value, { stream: true });
        }
        return JSON.parse(text + decoder.decode());
      } finally { await reader.cancel().catch(() => undefined); reader.releaseLock(); }
    } catch { return null; }
  };
}
