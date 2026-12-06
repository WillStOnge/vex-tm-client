type Fn = (...args: any[]) => void;

export class TypedEmitter<E extends { [K in keyof E]: Fn }> {
    private listeners = new Map<keyof E, Set<Fn>>();

    on<K extends keyof E>(event: K, fn: E[K]): this {
        (
            this.listeners.get(event) ??
            this.listeners.set(event, new Set()).get(event)!
        ).add(fn);
        return this;
    }

    off<K extends keyof E>(event: K, fn: E[K]): this {
        this.listeners.get(event)?.delete(fn);
        return this;
    }

    once<K extends keyof E>(event: K, fn: E[K]): this {
        const wrapper = ((...a: any[]) => {
            this.off(event, wrapper as E[K]);
            fn(...a);
        }) as E[K];
        return this.on(event, wrapper);
    }

    protected emit<K extends keyof E>(
        event: K,
        ...args: Parameters<E[K]>
    ): boolean {
        const set = this.listeners.get(event);
        set?.forEach((fn) => fn(...args));
        return !!set?.size;
    }
}
