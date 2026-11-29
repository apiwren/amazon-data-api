import type {
  AutocompleteData, BestSellersData, CategoriesData, CategoryProductsData, Country, DealsData, Envelope, ListType,
  InfluencerPostProductsData, InfluencerPostsData, InfluencerProfile, OfferCondition, LookupData, OffersData, Product, ProductBatch, PromoDetails, RawPage, Reviews, SearchData,
  SearchCategoriesData, SellerProductsData, SellerProfile, SellerReviewsData, Sort,
} from './types.js';
export * from './types.js';

const HOST = 'amazon-data-api-search-product-reviews-best-sellers.p.rapidapi.com';

export class AmazonDataError extends Error {
  constructor(public code: string, public status: number, message: string) {
    super(message);
    this.name = 'AmazonDataError';
  }
}

export class AmazonData {
  private apiKey: string;
  private fetchFn: typeof fetch;

  constructor(opts: { apiKey: string; fetch?: typeof fetch }) {
    if (!opts?.apiKey) throw new TypeError('apiKey is required');
    this.apiKey = opts.apiKey;
    this.fetchFn = opts.fetch ?? globalThis.fetch;
  }

  /**
   * `brand`: brand names, comma-separated. `filters`: comma-separated `value`s from a previous response's `refinements`
   * (Prime, 4 stars and up, condition, deal type); they differ by marketplace.
   * `language`: a locale the marketplace offers, e.g. `es_US`. `delivery_zipcode`: a postal code in the marketplace; the
   * response then carries `delivery_location`.
   */
  search(p: { query: string; country?: Country; page?: number; sort?: Sort; min_price?: number; max_price?: number; category?: string; brand?: string; seller_id?: string; filters?: string; language?: string; delivery_zipcode?: string }) {
    return this.get<SearchData>('search', p);
  }
  /** `include_offers` (RapidAPI only) adds `offers`, billed as a second request. See `search` for `language` and `delivery_zipcode`. */
  productDetails(p: { asin: string; country?: Country; include_offers?: boolean; language?: string; delivery_zipcode?: string }) {
    return this.get<Product>('product-details', p);
  }
  /** Up to 10 ASINs in one call (RapidAPI only), billed per product returned. An ASIN that fails gets its own `{ asin, error }` entry. */
  async productDetailsBatch(p: { asins: string[]; country?: Country; include_offers?: boolean; language?: string; delivery_zipcode?: string }): Promise<Envelope<ProductBatch>> {
    const { asins, ...rest } = p;
    if (!asins?.length || asins.length > 10) throw new TypeError('asins must hold 1 to 10 ASINs');
    const res = await this.get<ProductBatch | Product>('product-details', { ...rest, asin: asins.join(',') });
    // One ASIN is answered as a plain product, so wrap it to keep one shape.
    return 'results' in res.data ? res as Envelope<ProductBatch> : { ...res, data: { results: [res.data] } };
  }
  productReviews(p: { asin: string; country?: Country }) {
    return this.get<Reviews>('product-reviews', p);
  }
  bestSellers(p: { category: string; type?: ListType; country?: Country; page?: 1 | 2; language?: string }) {
    return this.get<BestSellersData>('best-sellers', p);
  }
  sellerProducts(p: { seller_id: string; country?: Country; page?: number; sort?: Sort }) {
    return this.get<SellerProductsData>('seller-products', p);
  }
  /** UPC, EAN, ISBN-10/13 or GTIN; hyphens and spaces are ignored. */
  productLookup(p: { identifier: string; country?: Country }) {
    return this.get<LookupData>('product-lookup', p);
  }
  /** `condition`: comma-separated OfferCondition values. `limit`: keep only the first n offers. */
  productOffers(p: { asin: string; country?: Country; page?: number; condition?: OfferCondition | string; prime?: boolean; limit?: number; delivery_zipcode?: string }) {
    return this.get<OffersData>('product-offers', p);
  }
  /** `department` and `brand` take a `value` from the response's `refinements`. */
  deals(p: { country?: Country; page?: 1; department?: string; brand?: string; price_range?: 1 | 2 | 3 | 4 | 5; min_discount?: number; four_stars_and_up?: boolean; prime_exclusive?: boolean } = {}) {
    return this.get<DealsData>('deals', p);
  }
  sellerProfile(p: { seller_id: string; country?: Country }) {
    return this.get<SellerProfile>('seller-profile', p);
  }
  /** Newest feedback first; pass the previous response's next_cursor as `cursor` for older pages. */
  sellerReviews(p: { seller_id: string; cursor?: string; star_rating?: 1 | 2 | 3 | 4 | 5; country?: Country }) {
    return this.get<SellerReviewsData>('seller-reviews', p);
  }
  /** `handle` is the name in amazon.com/shop/<handle>. */
  influencerProfile(p: { handle: string; country?: Country }) {
    return this.get<InfluencerProfile>('influencer-profile', p);
  }
  /** The newest video posts (up to 10), each with the ASINs it features. */
  influencerPosts(p: { handle: string; country?: Country }) {
    return this.get<InfluencerPostsData>('influencer-posts', p);
  }
  /** The products in a "List" post: title, item count and the first page (about 20). `post_id` as in amzn1.ideas.<id>. US only. */
  influencerPostProducts(p: { handle: string; post_id: string; country?: Country }) {
    return this.get<InfluencerPostProductsData>('influencer-post-products', p);
  }
  /** `promo_id` is the ID in an amazon.com/promotion/psp/<promo_id> link. */
  promoCodeDetails(p: { promo_id: string; country?: Country }) {
    return this.get<PromoDetails>('promo-code-details', p);
  }
  /** Raw HTML of any page on the 23 Amazon marketplaces; the marketplace comes from the URL. */
  scrapeUrl(p: { url: string; country?: Country }) {
    return this.get<RawPage>('scrape-url', p);
  }
  /** Omit `category` for the top-level tree; pass a returned `path` to go one level down. */
  categories(p: { category?: string; country?: Country } = {}) {
    return this.get<CategoriesData>('categories', p);
  }
  /** The departments of Amazon's search box; pass an `alias` to `search` as `category`. */
  searchCategories(p: { country?: Country } = {}) {
    return this.get<SearchCategoriesData>('categories', { ...p, type: 'search' });
  }
  searchAutocomplete(p: { query: string; country?: Country }) {
    return this.get<AutocompleteData>('search-autocomplete', p);
  }
  productsByCategory(p: { category: string; country?: Country; page?: number; sort?: Sort; brand?: string; filters?: string; language?: string }) {
    return this.get<CategoryProductsData>('products-by-category', p);
  }

  private async get<T>(path: string, params: object): Promise<Envelope<T>> {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined) qs.set(k, String(v));
    // Unbound call: a stored globalThis.fetch throws 'Illegal invocation' when called as a method.
    const f = this.fetchFn;
    const res = await f(`https://${HOST}/${path}?${qs}`, {
      headers: { 'X-RapidAPI-Key': this.apiKey, 'X-RapidAPI-Host': HOST },
    });
    const text = await res.text();
    let body: any;
    try { body = JSON.parse(text); } catch { body = undefined; }
    // The API answers caller mistakes with 200 and an error body, so check the body before the status.
    if (res.ok && body !== undefined && !body.error) return body;
    if (res.ok && body === undefined) throw new AmazonDataError('http_error', res.status, 'Invalid JSON in response');
    if (body?.error?.code) throw new AmazonDataError(body.error.code, res.status, body.error.message);
    if (typeof body?.message === 'string') throw new AmazonDataError('rapidapi_error', res.status, body.message);
    throw new AmazonDataError('http_error', res.status, `HTTP ${res.status}`);
  }
}
