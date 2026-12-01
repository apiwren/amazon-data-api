# Amazon Data API: client and MCP server

[![apiwren/amazon-data-api MCP server](https://glama.ai/mcp/servers/apiwren/amazon-data-api/badges/score.svg)](https://glama.ai/mcp/servers/apiwren/amazon-data-api)

Amazon product data for 23 marketplaces, without the PA-API 5 shutdown and without the Creators API's 10-sales rule: search, product details, ratings, seller offers, sellers, deals, categories and best sellers as JSON.

> Earning Amazon Associates commissions? Check your Associates agreement before using any non-Amazon data source.

**[Try it free on RapidAPI](https://rapidapi.com/apiwren-apiwren-default/api/amazon-data-api-search-product-reviews-best-sellers)** (free plan: 20 requests a month)

Every endpoint, with parameters and a recorded response: [apiwren.com/amazon-product-api](https://apiwren.com/amazon-product-api). Is PA-API gone for you? See [Amazon PA-API alternatives after PA-API 5](https://apiwren.com/guides/amazon-pa-api-alternative).

## Example

`GET /product-details?asin=B088NRLMPV&country=US`

```json
{
  "data": {
    "asin": "B088NRLMPV",
    "title": "Anker USB C to USB C Cable, 60W Fast Charging Cable (2-Pack, 6 ft, Black)",
    "brand": "Anker",
    "url": "https://www.amazon.com/dp/B088NRLMPV",
    "price": 9.99,
    "original_price": null,
    "currency": "USD",
    "images": ["https://m.media-amazon.com/images/I/71IE9dLBduL._AC_SL1500_.jpg"],
    "rating": 4.7,
    "total_ratings": 90221,
    "availability": "In Stock",
    "is_prime": false,
    "is_amazon_choice": true,
    "is_best_seller": false,
    "about": ["Durable Design: Reinforced nylon exterior and a robust core ..."],
    "categories": ["Electronics", "Computers & Accessories", "Computer Accessories & Peripherals", "Cables & Accessories", "Cables & Interconnects", "USB Cables"],
    "best_sellers_rank": [{ "rank": 1, "category": "USB Cables" }],
    "sales_volume": "10K+ bought in past month",
    "has_variations": true
  },
  "meta": { "country": "US", "cached": false, "fetched_at": "2026-10-22T14:05:11.000Z" }
}
```

The full response also has `description`, a `product_details` table and `deal` (`{ badge, ends_in, ends_at }` when the product is on a deal, `ends_at` in ISO 8601 UTC). Fields Amazon does not show for a product are `null` (or `[]`); `best_sellers_rank` is `[]` only for Amazon's own devices (Echo, Fire TV, Kindle), whose pages show no rank.

## Endpoints

| Endpoint | Client method | MCP tool | Returns |
|---|---|---|---|
| `GET /search` | `search` | `search_products` | keyword search with page, sort, price range, category (alias or up to 5 node IDs), up to 5 seller IDs, `is_prime`, `four_stars_and_up`, `product_condition`, language and delivery ZIP code; each result has `is_prime` and `savings_percent` |
| `GET /product-details` | `productDetails` | `get_product` | one product by ASIN: title, price, images, rating, availability, details table, Best Sellers Rank, deal with its end time, review summary, Prime-only price flag; optional offers, language and delivery ZIP code |
| `GET /product-details` (several ASINs) | `productDetailsBatch` | (none) | up to 10 products in one call, billed per product |
| `GET /product-reviews` | `productReviews` | `get_reviews` | rating, star breakdown, Amazon's "Customers say" summary, topic tags |
| `GET /best-sellers` | `bestSellers` | `get_best_sellers` | Best Sellers, New Releases, Movers & Shakers, Most Wished For, Gift Ideas; ranks 1 to 100, 50 per page, each with title, price and rating |
| `GET /products-by-category` | `productsByCategory` | `get_category_products` | products in a category, no keyword needed |
| `GET /product-lookup` | `productLookup` | `lookup_product` | find the product for a UPC, EAN, ISBN or GTIN barcode |
| `GET /product-offers` | `productOffers` | `get_offers` | every seller's offer: price, condition, seller rating, FBA, Prime, delivery date and price; offer count with and without the featured offer |
| `GET /seller-products` | `sellerProducts` | `get_seller_products` | a third-party seller's storefront |
| `GET /seller-profile` | `sellerProfile` | `get_seller_profile` | seller business name and address, rating, feedback counts, star breakdown |
| `GET /seller-reviews` | `sellerReviews` | `get_seller_reviews` | a seller's buyer feedback, newest first, paged with a cursor |
| `GET /deals` | `deals` | `get_deals` | today's deals: deal price, list price, savings, % claimed, end time |
| `GET /categories` | `categories` | `get_categories` | the category tree, one level at a time |
| `GET /categories?type=search` | `searchCategories` | `get_search_categories` | the departments of Amazon's search box, for `search`'s `category` |
| `GET /search-autocomplete` | `searchAutocomplete` | `search_autocomplete` | Amazon's search-box suggestions |
| `GET /promo-code-details` | `promoCodeDetails` | `get_promotion` | a promotion by ID: title, schedule, how to claim, seller |
| `GET /influencer-profile` | `influencerProfile` | `get_influencer_profile` | an influencer storefront: name, bio, social links, trending products |
| `GET /influencer-posts` | `influencerPosts` | `get_influencer_posts` | an influencer's newest video posts and the ASINs they feature |
| `GET /influencer-post-products` | `influencerPostProducts` | `get_influencer_list_products` | the products in an influencer's list post (US) |
| `GET /scrape-url` | `scrapeUrl` | (none: multi-MB HTML) | the raw HTML of any page on the 23 Amazon marketplaces |

A few endpoints are not available in every marketplace (for example `/search-autocomplete` in IN). The [RapidAPI docs](https://rapidapi.com/apiwren-apiwren-default/api/amazon-data-api-search-product-reviews-best-sellers) have the full endpoint × marketplace table; an unavailable pair returns `country_unavailable`.

## Marketplaces

Pass `country` as one of these codes (default `US`). Prices come back in the marketplace's currency. Text is in the language Amazon serves by default, which is English on the European and Japanese sites.

| Code | Marketplace | Code | Marketplace | Code | Marketplace |
|---|---|---|---|---|---|
| US | amazon.com | SE | amazon.se | IN | amazon.in |
| CA | amazon.ca | PL | amazon.pl | JP | amazon.co.jp |
| MX | amazon.com.mx | BE | amazon.com.be | SG | amazon.sg |
| BR | amazon.com.br | TR | amazon.com.tr | AU | amazon.com.au |
| GB | amazon.co.uk | AE | amazon.ae | IE | amazon.ie |
| DE | amazon.de | SA | amazon.sa | ZA | amazon.co.za |
| FR | amazon.fr | EG | amazon.eg | IT | amazon.it |
| ES | amazon.es | NL | amazon.nl | | |

The United Kingdom is `GB`, not `UK`.

## Quickstart: JavaScript / TypeScript

Subscribe on [RapidAPI](https://rapidapi.com/apiwren-apiwren-default/api/amazon-data-api-search-product-reviews-best-sellers) and copy your key. Needs Node 18+ (or Deno, Bun, a browser, Workers). One runtime dependency: zod.

```sh
npm install amazon-data-api
```

```ts
import { AmazonData, AmazonDataError } from 'amazon-data-api';

const amazon = new AmazonData({ apiKey: process.env.RAPIDAPI_KEY! });

try {
  const { data, meta } = await amazon.productDetails({ asin: 'B088NRLMPV', country: 'US' });
  console.log(data.title, data.price, data.currency, meta.fetched_at);
} catch (e) {
  if (e instanceof AmazonDataError) console.error(e.code, e.status, e.message);
  else throw e;
}
```

## Quickstart: MCP server

Gives Claude and other MCP clients eighteen tools: `search_products`, `get_product`, `get_reviews`, `get_best_sellers`, `get_category_products`, `lookup_product`, `get_offers`, `get_seller_products`, `get_seller_profile`, `get_deals`, `get_categories`, `get_search_categories`, `search_autocomplete`, `get_seller_reviews`, `get_promotion`, `get_influencer_profile`, `get_influencer_posts`, `get_influencer_list_products`.

Claude Desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "amazon-data": {
      "command": "npx",
      "args": ["-y", "amazon-data-api-mcp"],
      "env": { "RAPIDAPI_KEY": "your-rapidapi-key" }
    }
  }
}
```

Claude Code:

```sh
claude mcp add amazon-data -e RAPIDAPI_KEY=your-rapidapi-key -- npx -y amazon-data-api-mcp
```

## Coming from PA-API?

See the [PA-API migration guide](docs/migrate-from-pa-api.md): field mapping, before/after code, and what the Creators API requires.

## FAQ

**Is it free?** The free plan on RapidAPI is 20 requests a month. RapidAPI asks for a card even on free plans. Pro is $15/month for 15,000 requests. The free Basic plan stops at its 20-request monthly quota; paid plans charge per-request overages beyond their included quota. See [current pricing and overage rates](https://apiwren.com/pricing).

**Why is `top_reviews` empty for US?** Amazon shows no review text to logged-out visitors on amazon.com, so `top_reviews` is always `[]` for `US`. The rating, star breakdown, summary and topic tags are still returned. Other marketplaces usually return 5 to 13 reviews. Full review lists need an Amazon login and are not available.

**Why is a field `null`?** Amazon does not show it for that product or marketplace. For example, `price` is `null` when a product is unavailable.

**Is the data live?** Each call reads Amazon's page at that moment, or returns a copy at most 10 minutes old (1 hour for best sellers). `meta.fetched_at` is when the page was read.

**Earning Amazon Associates commissions? Check your Associates agreement before using any non-Amazon data source.**

## Support

Questions and bug reports: the Discussions tab on the [RapidAPI listing](https://rapidapi.com/apiwren-apiwren-default/api/amazon-data-api-search-product-reviews-best-sellers).

## Licence

MIT
