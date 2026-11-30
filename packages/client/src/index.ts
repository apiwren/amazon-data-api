import type {
  AutocompleteData, BestSellersData, CategoriesData, CategoryProductsData, DealsData, Envelope,
  InfluencerPostProductsData, InfluencerPostsData, InfluencerProfile, LookupData, OffersData, Product, ProductBatch, PromoDetails, RawPage, Reviews, SearchData,
  SearchCategoriesData, SellerProductsData, SellerProfile, SellerReviewsData,
} from './types.js';
import { ENDPOINTS, type EndpointName, type Params } from './endpoints.js';
export * from './types.js';
export * from './endpoints.js';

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
  search(p: Params<'search'>) {
    return this.get<SearchData>('search', p);
  }
  /** `include_offers` (RapidAPI only) adds `offers`, billed as a second request. See `search` for `language` and `delivery_zipcode`. */
  productDetails(p: Params<'productDetails'>) {
    return this.get<Product>('productDetails', p);
  }
  /** Up to 10 ASINs in one call (RapidAPI only), billed per product returned. An ASIN that fails gets its own `{ asin, error }` entry. */
  async productDetailsBatch(p: Omit<Params<'productDetails'>, 'asin'> & { asins: string[] }): Promise<Envelope<ProductBatch>> {
    const { asins, ...rest } = p;
    if (!asins?.length || asins.length > 10) throw new TypeError('asins must hold 1 to 10 ASINs');
    const res = await this.get<ProductBatch | Product>('productDetails', { ...rest, asin: asins.join(',') });
    // One ASIN is answered as a plain product, so wrap it to keep one shape.
    return 'results' in res.data ? res as Envelope<ProductBatch> : { ...res, data: { results: [res.data] } };
  }
  productReviews(p: Params<'productReviews'>) {
    return this.get<Reviews>('productReviews', p);
  }
  bestSellers(p: Params<'bestSellers'>) {
    return this.get<BestSellersData>('bestSellers', p);
  }
  sellerProducts(p: Params<'sellerProducts'>) {
    return this.get<SellerProductsData>('sellerProducts', p);
  }
  /** UPC, EAN, ISBN-10/13 or GTIN; hyphens and spaces are ignored. */
  productLookup(p: Params<'productLookup'>) {
    return this.get<LookupData>('productLookup', p);
  }
  /** `condition`: comma-separated OfferCondition values. `limit`: keep only the first n offers. */
  productOffers(p: Params<'productOffers'>) {
    return this.get<OffersData>('productOffers', p);
  }
  /** `department` and `brand` take a `value` from the response's `refinements`. */
  deals(p: Params<'deals'> & { page?: 1 } = {}) {
    return this.get<DealsData>('deals', p);
  }
  sellerProfile(p: Params<'sellerProfile'>) {
    return this.get<SellerProfile>('sellerProfile', p);
  }
  /** Newest feedback first; pass the previous response's next_cursor as `cursor` for older pages. */
  sellerReviews(p: Params<'sellerReviews'>) {
    return this.get<SellerReviewsData>('sellerReviews', p);
  }
  /** `handle` is the name in amazon.com/shop/<handle>. */
  influencerProfile(p: Params<'influencerProfile'>) {
    return this.get<InfluencerProfile>('influencerProfile', p);
  }
  /** The newest video posts (up to 10), each with the ASINs it features. */
  influencerPosts(p: Params<'influencerPosts'>) {
    return this.get<InfluencerPostsData>('influencerPosts', p);
  }
  /** The products in a "List" post: title, item count and the first page (about 20). `post_id` as in amzn1.ideas.<id>. US only. */
  influencerPostProducts(p: Params<'influencerPostProducts'>) {
    return this.get<InfluencerPostProductsData>('influencerPostProducts', p);
  }
  /** `promo_id` is the ID in an amazon.com/promotion/psp/<promo_id> link. */
  promoCodeDetails(p: Params<'promoCodeDetails'>) {
    return this.get<PromoDetails>('promoCodeDetails', p);
  }
  /** Raw HTML of any page on the 23 Amazon marketplaces; the marketplace comes from the URL. */
  scrapeUrl(p: Params<'scrapeUrl'>) {
    return this.get<RawPage>('scrapeUrl', p);
  }
  /** Omit `category` for the top-level tree; pass a returned `path` to go one level down. */
  categories(p: Params<'categories'> = {}) {
    return this.get<CategoriesData>('categories', p);
  }
  /** The departments of Amazon's search box; pass an `alias` to `search` as `category`. */
  searchCategories(p: Params<'searchCategories'> = {}) {
    return this.get<SearchCategoriesData>('searchCategories', p);
  }
  searchAutocomplete(p: Params<'searchAutocomplete'>) {
    return this.get<AutocompleteData>('searchAutocomplete', p);
  }
  productsByCategory(p: Params<'productsByCategory'>) {
    return this.get<CategoryProductsData>('productsByCategory', p);
  }

  private async get<T>(name: EndpointName, params: object): Promise<Envelope<T>> {
    const { path, ...e } = ENDPOINTS[name];
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, ...('fixed' in e ? e.fixed : {}) })) if (v !== undefined) qs.set(k, String(v));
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
