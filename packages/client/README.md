# amazon-data-api

Typed client for the [Amazon Data API](https://rapidapi.com/apiwren-apiwren-default/api/amazon-data-api-search-product-reviews-best-sellers) on RapidAPI: search, product details, ratings, offers, sellers, deals, categories and best sellers for 23 Amazon marketplaces. One runtime dependency (zod, for the parameter schemas); uses global `fetch` (Node 18+, Deno, Bun, browsers, Workers).

> Earning Amazon Associates commissions? Check your Associates agreement before using any non-Amazon data source.

```sh
npm install amazon-data-api
```

```ts
import { AmazonData, AmazonDataError } from 'amazon-data-api';

const amazon = new AmazonData({ apiKey: process.env.RAPIDAPI_KEY! });

const { data } = await amazon.search({ query: 'usb c cable', country: 'US', sort: 'reviews' });
const product = await amazon.productDetails({ asin: data.results[0].asin });
const reviews = await amazon.productReviews({ asin: 'B088NRLMPV', country: 'DE' });
const top = await amazon.bestSellers({ category: 'electronics', type: 'new-releases' });
const offers = await amazon.productOffers({ asin: 'B088NRLMPV' });
const byBarcode = await amazon.productLookup({ identifier: '0885909950805' });
const seller = await amazon.sellerProfile({ seller_id: 'A2L77EE7U53NWQ' });
const deals = await amazon.deals({ country: 'GB' });
```

Also: `sellerProducts`, `sellerReviews`, `productsByCategory`, `categories`, `searchAutocomplete`, `promoCodeDetails`, `influencerProfile`, `influencerPosts`, `influencerPostProducts`, `scrapeUrl`. Search, category products, offers, deals and seller reviews take filters (brand, seller, Amazon refinements, condition, Prime, department, discount, star rating). Every method returns `{ data, meta }`, typed with every response field (for example `is_prime` and `savings_percent` on search results, `deal.ends_at` on products, `total_offers_with_featured` on offers). Errors throw `AmazonDataError` with `code` (the API's `error.code`, e.g. `invalid_input`, `not_found`, `busy`) and `status` (HTTP status; request errors such as `not_found` arrive with 200).

Get a key and a free plan (20 requests a month) on [RapidAPI](https://rapidapi.com/apiwren-apiwren-default/api/amazon-data-api-search-product-reviews-best-sellers). Endpoint reference with example responses: https://apiwren.com/amazon-product-api. Source and full docs: https://github.com/apiwren/amazon-data-api

MIT
