import { describe, it, expect, vi } from 'vitest';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { AmazonData } from 'amazon-data-api';
import { createServer } from '../src/server.js';

const HOST = 'amazon-data-api-search-product-reviews-best-sellers.p.rapidapi.com';
const reply = (status: number, body: unknown) =>
  vi.fn(async (_url: string) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }));
const ok = () => reply(200, { data: { ok: 1 }, meta: { country: 'US', cached: false, fetched_at: 'x' } });

async function connect(fetch: any = ok()) {
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createServer(new AmazonData({ apiKey: 'k', fetch })).connect(a);
  const client = new Client({ name: 't', version: '0' });
  await client.connect(b);
  return client;
}

describe('mcp server', () => {
  it('lists the 18 tools', async () => {
    const c = await connect();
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
    const t = (await (await connect()).listTools()).tools.find(t => t.name === tool)!;
    for (const w of words) expect(t.description).toContain(w);
  });
  it.each([
    ['get_offers', { asin: 'B088NRLMPV', page: 2 }, 'product-offers?asin=B088NRLMPV&page=2'],
    ['get_offers', { asin: 'B088NRLMPV', limit: 3, delivery_zipcode: '99501' }, 'product-offers?asin=B088NRLMPV&limit=3&delivery_zipcode=99501'],
    ['get_product', { asin: 'B088NRLMPV', include_offers: true, language: 'es_US', delivery_zipcode: '99501' }, 'product-details?asin=B088NRLMPV&include_offers=true&language=es_US&delivery_zipcode=99501'],
    ['get_reviews', { asin: 'B088NRLMPV' }, 'product-reviews?asin=B088NRLMPV'],
    ['get_best_sellers', { category: 'electronics', type: 'new-releases', page: 2 }, 'best-sellers?category=electronics&type=new-releases&page=2'],
    ['get_seller_products', { seller_id: 'A2L77EE7U53NWQ', sort: 'newest' }, 'seller-products?seller_id=A2L77EE7U53NWQ&sort=newest'],
    ['get_search_categories', { country: 'DE' }, 'categories?country=DE&type=search'],
    ['lookup_product', { identifier: '0885909950805' }, 'product-lookup?identifier=0885909950805'],
    ['get_seller_profile', { seller_id: 'A2L77EE7U53NWQ' }, 'seller-profile?seller_id=A2L77EE7U53NWQ'],
    ['get_categories', {}, 'categories?'],
    ['get_seller_reviews', { seller_id: 'A2L77EE7U53NWQ', cursor: 'eyJhIjoxfQ==' }, 'seller-reviews?seller_id=A2L77EE7U53NWQ&cursor=eyJhIjoxfQ%3D%3D'],
    ['get_seller_reviews', { seller_id: 'A2L77EE7U53NWQ', star_rating: 1 }, 'seller-reviews?seller_id=A2L77EE7U53NWQ&star_rating=1'],
    ['get_influencer_profile', { handle: 'deliciousencounters' }, 'influencer-profile?handle=deliciousencounters'],
    ['get_influencer_posts', { handle: 'rodrick', country: 'US' }, 'influencer-posts?handle=rodrick&country=US'],
    ['get_influencer_list_products', { handle: 'madison.lecroy', post_id: 'amzn1.ideas.382NVFBNK3GGQ' }, 'influencer-post-products?handle=madison.lecroy&post_id=amzn1.ideas.382NVFBNK3GGQ'],
    ['get_promotion', { promo_id: 'A2BCF666XZ7UFF', country: 'CA' }, 'promo-code-details?promo_id=A2BCF666XZ7UFF&country=CA'],
    ['get_deals', { department: '15690151', min_discount: 40, prime_exclusive: true }, 'deals?department=15690151&min_discount=40&prime_exclusive=true'],
    ['search_products', { query: 'usb c cable', brand: 'Anker', filters: 'p_72:1248879011' }, 'search?query=usb+c+cable&brand=Anker&filters=p_72%3A1248879011'],
    ['search_products', { query: 'phone', is_prime: true, four_stars_and_up: true, product_condition: 'new', seller_id: 'A294P4X9EWVXLJ,ATVPDKIKX0DER', category: '172282,541966' }, 'search?query=phone&is_prime=true&four_stars_and_up=true&product_condition=new&seller_id=A294P4X9EWVXLJ%2CATVPDKIKX0DER&category=172282%2C541966'],
    ['search_autocomplete', { query: 'usb' }, 'search-autocomplete?query=usb'],
    ['get_category_products', { category: 'toys', sort: 'reviews' }, 'products-by-category?category=toys&sort=reviews'],
  ])('%s requests the right endpoint and returns data', async (tool, args, path) => {
    const f = ok();
    const r: any = await (await connect(f)).callTool({ name: tool, arguments: args });
    // Parameter order follows the schema's key order and doesn't matter to the API.
    const sorted = (u: URL) => [u.origin + u.pathname, [...u.searchParams].sort()];
    expect(sorted(new URL(f.mock.calls[0][0]))).toEqual(sorted(new URL(`https://${HOST}/${path}`)));
    expect(JSON.parse(r.content[0].text)).toEqual({ ok: 1 });
  });
  it('maps an API error to isError', async () => {
    const f = reply(404, { error: { code: 'not_found', message: 'gone' } });
    const r: any = await (await connect(f)).callTool({ name: 'get_product', arguments: { asin: 'B088NRLMPV' } });
    expect(r.isError).toBe(true);
    expect(r.content[0].text).toBe('not_found (404): gone');
  });
  it('reports the package.json version', async () => {
    const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    expect((await connect()).getServerVersion()?.version).toBe(version);
  });
  it('rejects invalid input', async () => {
    const f = ok();
    const r: any = await (await connect(f)).callTool({ name: 'get_best_sellers', arguments: { category: 'electronics', page: 3 } }).catch(e => ({ isError: true, e }));
    expect(r.isError).toBe(true);
    expect(f).not.toHaveBeenCalled();
  });
  it.each([
    { product_condition: 'refurbished' },
    { seller_id: 'A294P4X9EWVXLJ,A294P4X9EWVXL1,A294P4X9EWVXL2,A294P4X9EWVXL3,A294P4X9EWVXL4,A294P4X9EWVXL5' },
  ])('search_products rejects %o', async (bad) => {
    const f = ok();
    const r: any = await (await connect(f)).callTool({ name: 'search_products', arguments: { query: 'phone', ...bad } }).catch(e => ({ isError: true, e }));
    expect(r.isError).toBe(true);
    expect(f).not.toHaveBeenCalled();
  });
  it('exits 1 with a one-line message without RAPIDAPI_KEY', () => {
    const { RAPIDAPI_KEY, ...env } = process.env;
    const r = spawnSync('node', ['dist/index.js'], { env, encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('RAPIDAPI_KEY');
    expect(r.stderr).not.toContain('    at ');
  });
});
