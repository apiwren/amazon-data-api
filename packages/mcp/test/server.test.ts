import { describe, it, expect, vi } from 'vitest';
import { spawnSync } from 'node:child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { AmazonDataError } from 'amazon-data-api';
import { createServer } from '../src/server.js';

async function connect(fake: any) {
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createServer(fake).connect(a);
  const client = new Client({ name: 't', version: '0' });
  await client.connect(b);
  return client;
}
const METHODS = ['search', 'productDetails', 'productReviews', 'bestSellers', 'sellerProducts', 'productLookup', 'productOffers',
  'deals', 'sellerProfile', 'categories', 'searchAutocomplete', 'productsByCategory', 'sellerReviews', 'influencerProfile',
  'influencerPosts', 'influencerPostProducts', 'promoCodeDetails', 'searchCategories'];
const fake = (): any => Object.fromEntries(METHODS.map(m => [m, vi.fn()]));

describe('mcp server', () => {
  it('lists the 18 tools', async () => {
    const c = await connect(fake());
    expect((await c.listTools()).tools.map(t => t.name).sort()).toEqual([
      'get_best_sellers', 'get_categories', 'get_category_products', 'get_deals', 'get_influencer_list_products', 'get_influencer_posts', 'get_influencer_profile',
      'get_offers', 'get_product', 'get_promotion', 'get_reviews', 'get_search_categories', 'get_seller_products', 'get_seller_profile', 'get_seller_reviews',
      'lookup_product', 'search_autocomplete', 'search_products',
    ]);
  });
  it.each([
    ['search_products', ['is_prime', 'Join Prime', 'savings_percent']],
    ['get_product', ['deal', 'ends_at', 'best_sellers_rank']],
    ['get_best_sellers', ['50 ranks', 'first 30']],
    ['get_offers', ['total_offers_with_featured']],
    ['get_deals', ['deal.ends_at']],
  ])('%s describes its response fields', async (tool, words) => {
    const t = (await (await connect(fake())).listTools()).tools.find(t => t.name === tool)!;
    for (const w of words) expect(t.description).toContain(w);
  });
  it.each([
    ['get_offers', 'productOffers', { asin: 'B088NRLMPV', page: 2 }],
    ['get_offers', 'productOffers', { asin: 'B088NRLMPV', limit: 3, delivery_zipcode: '99501' }],
    ['get_product', 'productDetails', { asin: 'B088NRLMPV', include_offers: true, language: 'es_US', delivery_zipcode: '99501' }],
    ['get_search_categories', 'searchCategories', { country: 'DE' }],
    ['lookup_product', 'productLookup', { identifier: '0885909950805' }],
    ['get_seller_profile', 'sellerProfile', { seller_id: 'A2L77EE7U53NWQ' }],
    ['get_categories', 'categories', {}],
    ['get_seller_reviews', 'sellerReviews', { seller_id: 'A2L77EE7U53NWQ', cursor: 'eyJhIjoxfQ==' }],
    ['get_influencer_profile', 'influencerProfile', { handle: 'deliciousencounters' }],
    ['get_influencer_posts', 'influencerPosts', { handle: 'rodrick', country: 'US' }],
    ['get_promotion', 'promoCodeDetails', { promo_id: 'A2BCF666XZ7UFF', country: 'CA' }],
    ['get_influencer_list_products', 'influencerPostProducts', { handle: 'madison.lecroy', post_id: 'amzn1.ideas.382NVFBNK3GGQ' }],
    ['get_seller_reviews', 'sellerReviews', { seller_id: 'A2L77EE7U53NWQ', star_rating: 1 }],
    ['get_deals', 'deals', { department: '15690151', min_discount: 40, prime_exclusive: true }],
    ['search_products', 'search', { query: 'usb c cable', brand: 'Anker', filters: 'p_72:1248879011' }],
  ])('%s calls client.%s', async (tool, method, args) => {
    const f = fake(); f[method].mockResolvedValue({ data: { ok: 1 }, meta: {} });
    const r: any = await (await connect(f)).callTool({ name: tool, arguments: args });
    expect(f[method]).toHaveBeenCalledWith(args);
    expect(JSON.parse(r.content[0].text)).toEqual({ ok: 1 });
  });
  it('get_product calls the client and returns data', async () => {
    const f = fake(); f.productDetails.mockResolvedValue({ data: { asin: 'B088NRLMPV' }, meta: {} });
    const r: any = await (await connect(f)).callTool({ name: 'get_product', arguments: { asin: 'B088NRLMPV' } });
    expect(f.productDetails).toHaveBeenCalledWith({ asin: 'B088NRLMPV' });
    expect(JSON.parse(r.content[0].text)).toEqual({ asin: 'B088NRLMPV' });
  });
  it('maps AmazonDataError to isError', async () => {
    const f = fake(); f.productDetails.mockRejectedValue(new AmazonDataError('not_found', 404, 'gone'));
    const r: any = await (await connect(f)).callTool({ name: 'get_product', arguments: { asin: 'B088NRLMPV' } });
    expect(r.isError).toBe(true);
    expect(r.content[0].text).toContain('not_found');
  });
  it('rejects invalid input', async () => {
    const f = fake();
    const r: any = await (await connect(f)).callTool({ name: 'get_best_sellers', arguments: { category: 'electronics', page: 3 } }).catch(e => ({ isError: true, e }));
    expect(r.isError).toBe(true);
    expect(f.bestSellers).not.toHaveBeenCalled();
  });
  it('exits 1 with a one-line message without RAPIDAPI_KEY', () => {
    const { RAPIDAPI_KEY, ...env } = process.env;
    const r = spawnSync('node', ['dist/index.js'], { env, encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('RAPIDAPI_KEY');
    expect(r.stderr).not.toContain('    at ');
  });
});
