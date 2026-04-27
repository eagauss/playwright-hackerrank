import { APIRequestContext } from '@playwright/test';

export class CartApi {
    constructor(private readonly request: APIRequestContext) {}

    async clear(): Promise<void> {
        const res = await this.request.get('/api/cart');
        if (!res.ok()) return;
        const items = await res.json();
        for (const item of items) {
            await this.request.delete(`/api/cart/${item.productId}`);
        }
    }

    async addItem(productId = 1, quantity = 1): Promise<void> {
        await this.request.post('/api/cart', { data: { productId, quantity } });
    }
}

export function parseMoney(text: string | null): number {
    return Number((text ?? '').replace(/[^0-9.]/g, ''));
}
