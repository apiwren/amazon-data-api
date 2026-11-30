import { createRequire } from 'node:module';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { AmazonDataError, ENDPOINTS, type AmazonData, type EndpointName } from 'amazon-data-api';

/** Tool name, the client method (and endpoint) it calls, and the description agents see. */
const TOOLS: [name: string, endpoint: EndpointName, description: string][] = [
  ['search_products', 'search', 'Search products. Each result has price, list price, savings_percent (Amazon\'s badge, or computed from price and list price), rating, sponsored and badge flags, and is_prime: true for a Prime badge or, on amazon.com, the "Join Prime to get FREE delivery" line; false on amazon.com when the delivery line lacks it; null when unknown.'],
  ['get_product', 'productDetails', 'Product details by ASIN: price, images, rating, availability, details table, best_sellers_rank ([] only for Amazon\'s own devices), is_prime, and deal { badge, ends_in, ends_at } where ends_at is the deal\'s end time (ISO 8601 UTC) from Amazon\'s countdown, or null.'],
  ['get_reviews', 'productReviews', 'Ratings and review highlights'],
  ['get_best_sellers', 'bestSellers', 'Best sellers and rankings: 50 ranks per page, each with title, price, rating and image. If Amazon\'s second request fails, items after the first 30 have only rank, ASIN and URL.'],
  ['get_seller_products', 'sellerProducts', "Products listed by a third-party seller (the seller's storefront)"],
  ['lookup_product', 'productLookup', 'Find the Amazon product for a barcode: UPC, EAN, ISBN or GTIN'],
  ['get_offers', 'productOffers', 'All seller offers for a product: price, condition, seller rating, FBA, Prime, delivery. The featured offer comes first. total_offers counts offers besides the featured one; total_offers_with_featured includes it (both null after page 1).'],
  ['get_deals', 'deals', "Today's deals on the marketplace's deals page, with optional filters. ends_at is usually null here; get_product returns a deal's end time as deal.ends_at."],
  ['get_seller_profile', 'sellerProfile', 'Seller profile: business name and address, rating, feedback counts and star breakdown'],
  ['get_seller_reviews', 'sellerReviews', "A seller's buyer feedback, newest first: rating, comment, rater, date"],
  ['get_influencer_profile', 'influencerProfile', "An Amazon influencer's storefront: name, bio, social links, trending products"],
  ['get_influencer_posts', 'influencerPosts', "An Amazon influencer's newest video posts, with the ASINs each one features"],
  ['get_influencer_list_products', 'influencerPostProducts', "The products in an Amazon influencer's list post (US): title, item count, first ~20 products"],
  ['get_promotion', 'promoCodeDetails', 'An Amazon promotion by ID: title, schedule, how to claim, the seller running it'],
  ['get_categories', 'categories', 'Category tree: top-level categories, or the children of one category'],
  ['get_search_categories', 'searchCategories', "The departments in Amazon's search box; pass an alias to search_products as category"],
  ['search_autocomplete', 'searchAutocomplete', "Amazon's search-box suggestions for a partial query"],
  ['get_category_products', 'productsByCategory', 'Browse the products in a category, without a search query'],
];

const { version } = createRequire(import.meta.url)('../package.json') as { version: string };

async function run(fn: () => Promise<{ data: unknown }>) {
  try {
    return { content: [{ type: 'text' as const, text: JSON.stringify((await fn()).data) }] };
  } catch (e) {
    const text = e instanceof AmazonDataError ? `${e.code} (${e.status}): ${e.message}` : `error: ${e instanceof Error ? e.message : String(e)}`;
    return { isError: true, content: [{ type: 'text' as const, text }] };
  }
}

export function createServer(client: AmazonData): McpServer {
  const server = new McpServer({ name: 'amazon-data-api-mcp', version });
  for (const [name, endpoint, description] of TOOLS) {
    // The schema validated p against this endpoint's own input shape.
    const call = client[endpoint] as (p: unknown) => Promise<{ data: unknown }>;
    server.registerTool(name, { description, inputSchema: ENDPOINTS[endpoint].input }, (p: unknown) => run(() => call.call(client, p)));
  }
  return server;
}
