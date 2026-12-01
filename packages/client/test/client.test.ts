import { describe, expect, expectTypeOf, it, test, vi } from 'vitest';
import { AmazonData, AmazonDataError, ENDPOINTS } from '../src/index.js';
import type { OffersData, Product, SearchResult } from '../src/types.js';

const HOST = 'amazon-data-api-search-product-reviews-best-sellers.p.rapidapi.com';
const reply = (status: number, body: string) =>
  vi.fn(async () => new Response(body, { status }));

describe('AmazonData', () => {
  it('productDetails sends url and headers, returns parsed body', async () => {
    const body = { data: { asin: 'B088NRLMPV' }, meta: { country: 'US', cached: false, fetched_at: 'x' } };
    const f = reply(200, JSON.stringify(body));
    const c = new AmazonData({ apiKey: 'k', fetch: f as any });
    expect(await c.productDetails({ asin: 'B088NRLMPV' })).toEqual(body);
    const [url, init] = f.mock.calls[0] as any;
    expect(url).toBe(`https://${HOST}/product-details?asin=B088NRLMPV`);
    expect(init.headers).toEqual({ 'X-RapidAPI-Key': 'k', 'X-RapidAPI-Host': HOST });
  });

  it('productDetailsBatch joins ASINs and returns the results list', async () => {
    const body = { data: { results: [{ asin: 'A' }, { asin: 'B', error: { code: 'not_found', message: 'x' } }] }, meta: { country: 'US', cached: false, fetched_at: 'x' } };
    const f = reply(200, JSON.stringify(body));
    const c = new AmazonData({ apiKey: 'k', fetch: f as any });
    expect(await c.productDetailsBatch({ asins: ['A', 'B'], include_offers: true })).toEqual(body);
    expect((f.mock.calls[0] as any)[0]).toBe(`https://${HOST}/product-details?include_offers=true&asin=A%2CB`);
  });

  it('productDetailsBatch wraps the plain product a single ASIN returns', async () => {
    const meta = { country: 'US', cached: false, fetched_at: 'x' };
    const c = new AmazonData({ apiKey: 'k', fetch: reply(200, JSON.stringify({ data: { asin: 'A' }, meta })) as any });
    expect(await c.productDetailsBatch({ asins: ['A'] })).toEqual({ data: { results: [{ asin: 'A' }] }, meta });
  });

  it('productDetailsBatch refuses an empty list or more than 10 ASINs without calling the API', async () => {
    const f = reply(200, '{}');
    const c = new AmazonData({ apiKey: 'k', fetch: f as any });
    await expect(c.productDetailsBatch({ asins: [] })).rejects.toThrow(TypeError);
    await expect(c.productDetailsBatch({ asins: Array(11).fill('A') })).rejects.toThrow(TypeError);
    expect(f).not.toHaveBeenCalled();
  });

  it('searchCategories asks for the search list', async () => {
    const f = reply(200, '{}');
    await new AmazonData({ apiKey: 'k', fetch: f as any }).searchCategories({ country: 'DE' });
    expect((f.mock.calls[0] as any)[0]).toBe(`https://${HOST}/categories?country=DE&type=search`);
  });

  it('search omits undefined params', async () => {
    const f = reply(200, '{}');
    await new AmazonData({ apiKey: 'k', fetch: f as any }).search({ query: 'usb c', sort: 'price_asc', country: undefined });
    expect((f.mock.calls[0] as any)[0]).toBe(`https://${HOST}/search?query=usb+c&sort=price_asc`);
  });

  it('search sends the named filters', async () => {
    const f = reply(200, '{}');
    await new AmazonData({ apiKey: 'k', fetch: f as any }).search({ query: 'phone', is_prime: true, four_stars_and_up: true, product_condition: 'new', seller_id: 'A294P4X9EWVXLJ,ATVPDKIKX0DER', category: '172282,541966' });
    expect((f.mock.calls[0] as any)[0]).toBe(`https://${HOST}/search?query=phone&is_prime=true&four_stars_and_up=true&product_condition=new&seller_id=A294P4X9EWVXLJ%2CATVPDKIKX0DER&category=172282%2C541966`);
  });

  it('maps API errors', async () => {
    const c = new AmazonData({ apiKey: 'k', fetch: reply(400, '{"error":{"code":"invalid_input","message":"bad asin"}}') as any });
    const e = await c.productDetails({ asin: 'x' }).catch((e) => e);
    expect(e).toBeInstanceOf(AmazonDataError);
    expect([e.code, e.status, e.message]).toEqual(['invalid_input', 400, 'bad asin']);
  });

  it('maps an error body sent with 200', async () => {
    const c = new AmazonData({ apiKey: 'k', fetch: reply(200, '{"error":{"code":"not_found","message":"no product"}}') as any });
    const e = await c.productDetails({ asin: 'x' }).catch((e) => e);
    expect(e).toBeInstanceOf(AmazonDataError);
    expect([e.code, e.status, e.message]).toEqual(['not_found', 200, 'no product']);
  });

  it('maps RapidAPI gateway errors', async () => {
    const c = new AmazonData({ apiKey: 'k', fetch: reply(403, '{"message":"You are not subscribed to this API."}') as any });
    const e = await c.productDetails({ asin: 'x' }).catch((e) => e);
    expect(e).toBeInstanceOf(AmazonDataError);
    expect([e.code, e.status, e.message]).toEqual(['rapidapi_error', 403, 'You are not subscribed to this API.']);
  });

  it('maps non-JSON errors', async () => {
    const c = new AmazonData({ apiKey: 'k', fetch: reply(502, '<html>bad gateway</html>') as any });
    const e = await c.bestSellers({ category: 'electronics' }).catch((e) => e);
    expect([e.code, e.status]).toEqual(['http_error', 502]);
  });

  it.each([
    ['sellerProducts', { seller_id: 'A2L77EE7U53NWQ', page: 2 }, 'seller-products?seller_id=A2L77EE7U53NWQ&page=2'],
    ['productLookup', { identifier: '0885909950805' }, 'product-lookup?identifier=0885909950805'],
    ['productOffers', { asin: 'B088NRLMPV', country: 'DE' }, 'product-offers?asin=B088NRLMPV&country=DE'],
    ['deals', undefined, 'deals?'],
    ['sellerProfile', { seller_id: 'A2L77EE7U53NWQ' }, 'seller-profile?seller_id=A2L77EE7U53NWQ'],
    ['categories', { category: 'electronics' }, 'categories?category=electronics'],
    ['searchAutocomplete', { query: 'usb c' }, 'search-autocomplete?query=usb+c'],
    ['productsByCategory', { category: 'toys', sort: 'reviews' }, 'products-by-category?category=toys&sort=reviews'],
    ['sellerReviews', { seller_id: 'A2L77EE7U53NWQ', cursor: 'eyJh+b/c==' }, 'seller-reviews?seller_id=A2L77EE7U53NWQ&cursor=eyJh%2Bb%2Fc%3D%3D'],
    ['influencerProfile', { handle: 'neyney.0_0', country: 'SG' }, 'influencer-profile?handle=neyney.0_0&country=SG'],
    ['influencerPosts', { handle: 'deliciousencounters' }, 'influencer-posts?handle=deliciousencounters'],
    ['promoCodeDetails', { promo_id: 'A2BCF666XZ7UFF', country: 'CA' }, 'promo-code-details?promo_id=A2BCF666XZ7UFF&country=CA'],
    ['scrapeUrl', { url: 'https://www.amazon.de/dp/B0CHYDJW36' }, 'scrape-url?url=https%3A%2F%2Fwww.amazon.de%2Fdp%2FB0CHYDJW36'],
  ])('%s hits the right path', async (method, params, path) => {
    const f = reply(200, '{}');
    await (new AmazonData({ apiKey: 'k', fetch: f as any }) as any)[method](params);
    expect((f.mock.calls[0] as any)[0]).toBe(`https://${HOST}/${path}`);
  });

  it('has a method for every endpoint (the MCP server calls them by key)', () => {
    for (const name of Object.keys(ENDPOINTS)) expect(typeof (AmazonData.prototype as any)[name]).toBe('function');
  });

  it('requires apiKey', () => {
    expect(() => new AmazonData({ apiKey: '' })).toThrow(TypeError);
  });

  test.skipIf(!process.env.RAPIDAPI_KEY)('live: productDetails US', async () => {
    const r = await new AmazonData({ apiKey: process.env.RAPIDAPI_KEY! }).productDetails({ asin: 'B088NRLMPV' });
    expect(r.data.asin).toBe('B088NRLMPV');
  }, 60000);
});

it('calls fetch unbound (no Illegal invocation with globalThis.fetch)', async () => {
  const f = function (this: unknown) {
    if (this !== undefined && this !== globalThis) throw new TypeError('Illegal invocation');
    return Promise.resolve(new Response('{}', { status: 200 }));
  };
  await expect(new AmazonData({ apiKey: 'k', fetch: f as any }).search({ query: 'x' })).resolves.toEqual({});
});

it('types deal.ends_at, total_offers_with_featured, is_prime and savings_percent', () => {
  expectTypeOf<OffersData['total_offers_with_featured']>().toEqualTypeOf<number | null>();
  expectTypeOf<NonNullable<Product['deal']>>().toEqualTypeOf<{ badge: string; ends_in: string | null; ends_at: string | null }>();
  expectTypeOf<SearchResult['is_prime']>().toEqualTypeOf<boolean | null>();
  expectTypeOf<SearchResult['savings_percent']>().toEqualTypeOf<number | null>();
});
