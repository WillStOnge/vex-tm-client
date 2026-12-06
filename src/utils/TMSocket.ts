export interface TMSocket {
    send(data: string): void | Promise<void>;
    close(): void | Promise<void>;
    onMessage(cb: (text: string) => void): void;
    onClose(cb: () => void): void;
}

export type SocketFactory = (
    url: string,
    headers: Record<string, string>
) => Promise<TMSocket>;

// Attempts to use node's WebSocket class, if we are running in a Node.js environment.
// If this cannot find node's WebSocket class, it will reject the returned Promise.
// Note: This will only work on Node 22+ (21 with --experimental-websocket).
export const defaultSocketFactory: SocketFactory = (url, headers) =>
    new Promise((resolve, reject) => {
        const nodeWs = (globalThis as any).WebSocket;

        if (!nodeWs) {
            return reject(new Error('No global WebSocket; pass socketFactory'));
        }

        const ws = new nodeWs(url, { headers });
        const decoder = new TextDecoder();

        ws.binaryType = 'arraybuffer';

        ws.addEventListener('error', (e: unknown) => reject(e), { once: true });

        // Uses node's WebSocket class to implement our TMSocket interface.
        ws.addEventListener(
            'open',
            () =>
                resolve({
                    send: (d) => ws.send(d),
                    close: () => ws.close(),
                    onMessage: (cb) =>
                        ws.addEventListener('message', (ev: MessageEvent) =>
                            cb(
                                typeof ev.data === 'string'
                                    ? ev.data
                                    : decoder.decode(ev.data)
                            )
                        ),
                    onClose: (cb) => ws.addEventListener('close', () => cb()),
                }),
            { once: true }
        );
    });
