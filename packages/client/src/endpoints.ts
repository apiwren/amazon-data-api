import { z } from 'zod';
import { COUNTRIES, LIST_TYPES, SORTS } from './types.js';

const country = z.enum(COUNTRIES).optional().describe('Amazon marketplace as an ISO country code. GB is amazon.co.uk. Default US.');
const sort = z.enum(SORTS).optional();
const page = z.number().int().min(1).max(20).optional();
const sellerId = z.string().regex(/^[A-Za-z0-9]{10,16}$/).describe('Amazon seller ID, e.g. A2L77EE7U53NWQ (the seller= value in seller links).');
const brand = z.string().max(320).optional().describe('Only these brands, by name, comma-separated (e.g. Anker,Belkin).');
const filters = z.string().max(1100).optional().describe('Any other Amazon filter: up to 10 comma-separated values from a previous response\'s refinements (e.g. deal type, a brand ID like p_123:3271). Values differ by marketplace.');
const asin = z.string().regex(/^[A-Za-z0-9]{10}$/).describe('10-character Amazon product ID (ASIN).');
const language = z.string().regex(/^[a-z]{2}_[A-Z]{2}$/).optional().describe('Page language the marketplace offers, e.g. es_US or en_GB on DE. Default: the marketplace language.');
const deliveryZipcode = z.string().min(3).max(12).optional().describe('Postal code in the marketplace to price and date delivery for, e.g. 99501.');
const handle = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{1,63}$/).describe('Influencer storefront name, as in amazon.com/shop/<handle>.');
const stars = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);

/**
 * One entry per client method: the API path it requests, its input schema, and any fixed query values.
 * The MCP server builds its tools from these schemas. The client uses them for parameter types only and does not validate.
 */
export const ENDPOINTS = {
  search: { path: 'search', input: {
    query: z.string().min(1).max(200).describe('Search keywords.'),
    country, page, sort,
    min_price: z.number().min(0).optional().describe("In the marketplace's currency."),
    max_price: z.number().min(0).optional(),
    category: z.string().optional().describe('Amazon search category alias (e.g. `electronics`), or one numeric browse node ID (e.g. `172541`). Only one category per call.'),
    brand,
    seller_id: z.string().regex(/^[A-Za-z0-9]{10,16}(,[A-Za-z0-9]{10,16}){0,4}$/).optional().describe("Only products sold by these third-party sellers: 1 to 5 seller IDs, comma-separated (the seller ID from a seller's storefront or `/product-offers`)."),
    is_prime: z.boolean().optional().describe('Only products Amazon marks for fast free delivery: the Prime filter, or "Free Shipping by Amazon" where logged-out pages show no Prime filter. Returns 400 when this search has neither.'),
    four_stars_and_up: z.boolean().optional().describe('Only products rated 4 stars and up. Returns 400 when this search has no 4 Stars & Up filter.'),
    product_condition: z.enum(['all', 'new', 'used', 'renewed', 'collectible']).optional().describe('Only products in this condition. `all` applies no condition filter. Returns 400 when this search has no filter for the chosen condition.'),
    filters: filters.describe('Any other Amazon filter: up to 10 comma-separated values from a previous response\'s refinements (e.g. deal type, a brand ID like p_123:3271). For Prime, 4 stars and up and condition use is_prime, four_stars_and_up and product_condition. Values differ by marketplace.'), language,
    delivery_zipcode: deliveryZipcode,
  } },
  productDetails: { path: 'product-details', input: {
    asin, country, language,
    delivery_zipcode: deliveryZipcode,
    include_offers: z.boolean().optional().describe('true to also return the first page of seller offers (costs a second request).'),
  } },
  productReviews: { path: 'product-reviews', input: { asin, country } },
  bestSellers: { path: 'best-sellers', input: {
    category: z.string().describe("Category slug as in Amazon's best-seller URLs, optionally with a node ID, e.g. electronics."),
    type: z.enum(LIST_TYPES).optional(),
    country,
    page: z.union([z.literal(1), z.literal(2)]).optional().describe('1 = ranks 1 to 50, 2 = ranks 51 to 100.'),
    language,
  } },
  sellerProducts: { path: 'seller-products', input: { seller_id: sellerId, country, page, sort } },
  productLookup: { path: 'product-lookup', input: {
    identifier: z.string().min(8).max(20).describe('UPC (12 digits), EAN/GTIN (8, 13 or 14 digits) or ISBN-10/13. Hyphens and spaces are ignored.'),
    country,
  } },
  productOffers: { path: 'product-offers', input: {
    asin, country, page,
    condition: z.string().optional().describe('Comma-separated: new, used, used_like_new, used_very_good, used_good, used_acceptable.'),
    prime: z.boolean().optional().describe('true for Prime-eligible offers only.'),
    limit: z.number().int().min(1).max(10).optional().describe('Return only the first n offers.'),
    delivery_zipcode: deliveryZipcode,
  } },
  deals: { path: 'deals', input: {
    country,
    department: z.string().regex(/^\d{1,15}$/).optional().describe('A departments value from refinements in a previous response.'),
    brand: z.string().optional().describe('A brands value from refinements, e.g. 200611|Ring.'),
    price_range: stars.optional().describe("Amazon's price bucket, 1 (lowest) to 5."),
    min_discount: z.number().int().min(1).max(99).optional().describe('At least this percent off.'),
    four_stars_and_up: z.boolean().optional(),
    prime_exclusive: z.boolean().optional(),
  } },
  sellerProfile: { path: 'seller-profile', input: { seller_id: sellerId, country } },
  sellerReviews: { path: 'seller-reviews', input: {
    seller_id: sellerId,
    cursor: z.string().optional().describe('next_cursor from the previous call, for older feedback. Omit for the newest page.'),
    star_rating: stars.optional().describe('Only feedback with this rating, last 12 months.'),
    country,
  } },
  influencerProfile: { path: 'influencer-profile', input: { handle, country } },
  influencerPosts: { path: 'influencer-posts', input: { handle, country } },
  influencerPostProducts: { path: 'influencer-post-products', input: {
    handle,
    post_id: z.string().regex(/^(amzn1\.ideas\.)?[A-Za-z0-9]{8,20}$/).describe('List post ID, e.g. amzn1.ideas.382NVFBNK3GGQ.'),
    country,
  } },
  promoCodeDetails: { path: 'promo-code-details', input: {
    promo_id: z.string().regex(/^[A-Za-z0-9]{8,20}$/).describe('The ID in an amazon.com/promotion/psp/<promo_id> link.'),
    country,
  } },
  scrapeUrl: { path: 'scrape-url', input: { url: z.string().describe('Any page URL on the 23 Amazon marketplaces.'), country } },
  categories: { path: 'categories', input: {
    category: z.string().optional().describe('A path returned by a previous call (e.g. electronics or electronics/172541). Omit for the top level.'),
    country,
  } },
  searchCategories: { path: 'categories', input: { country }, fixed: { type: 'search' } },
  searchAutocomplete: { path: 'search-autocomplete', input: { query: z.string().min(1).max(100), country } },
  productsByCategory: { path: 'products-by-category', input: {
    category: z.string().describe('Search category alias (e.g. electronics) or numeric browse node ID (e.g. 172541).'),
    country, page, sort, brand, filters, language,
  } },
} satisfies Record<string, { path: string; input: z.ZodRawShape; fixed?: Record<string, string> }>;

export type EndpointName = keyof typeof ENDPOINTS;
/** The parameters a client method takes, derived from its endpoint's schema. */
export type Params<K extends EndpointName> = z.input<z.ZodObject<(typeof ENDPOINTS)[K]['input']>>;
