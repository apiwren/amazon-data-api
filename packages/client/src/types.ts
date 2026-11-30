export const COUNTRIES = ['US','CA','MX','BR','GB','DE','FR','IT','ES','NL','SE','PL','BE','TR','AE','SA','EG','IN','JP','SG','AU','IE','ZA'] as const;
export const LIST_TYPES = ['bestsellers','new-releases','movers-and-shakers','most-wished-for','gift-ideas'] as const;
export const SORTS = ['relevance','price_asc','price_desc','reviews','newest','bestsellers'] as const;
export type Country = typeof COUNTRIES[number];
export type ListType = typeof LIST_TYPES[number];
export type Sort = typeof SORTS[number];

export interface Envelope<T> {
  data: T;
  meta: { country: Country; cached: boolean; fetched_at: string };
}

export interface SearchResult {
  position: number;
  asin: string;
  title: string;
  url: string;
  image: string | null;
  price: number | null;
  original_price: number | null;
  currency: string;
  rating: number | null;
  total_ratings: number | null;
  /** true for a Prime badge or, on amazon.com, the "Join Prime to get FREE delivery" line; false on amazon.com when the delivery line lacks it; null when unknown. */
  is_prime: boolean | null;
  is_sponsored: boolean;
  is_amazon_choice: boolean;
  is_best_seller: boolean;
  sales_volume: string | null;
  subtitle: string | null;
  badges: string[];
  best_seller_category: string | null;
  amazon_choice_keyword: string | null;
  deal_badge: string | null;
  sustainability: boolean;
  is_small_business: boolean;
  seller_id: string | null;
  image_large: string | null;
  authors: string[];
  publication_date: string | null;
  formats: { name: string; price: number | null; original_price: number | null }[];
  series: string | null;
  unit_price: UnitPrice | null;
  original_price_type: string | null;
  /** Amazon's discount badge; without one, computed from `price` and `original_price` (1 to 99). */
  savings_percent: number | null;
  coupon: string | null;
  promotions: string[];
  more_buying_choices: { price: number | null; offers_count: number | null; text: string } | null;
  delivery: { text: string | null; fastest_text: string | null } | null;
  stock_left: number | null;
  points: Points | null;
  installments: string | null;
}
export interface UnitPrice { amount: number | null; unit: string | null; text: string }
export interface Points { amount: number; percent: number | null }
export interface Refinement { id: string; name: string; options: { name: string; value: string | null }[] }
export interface SearchPage {
  total_results: number | null;
  total_results_text: string | null;
  total_pages: number | null;
  corrected_query: string | null;
  related_searches: string[];
  refinements: Refinement[];
  sort_options: string[];
}
export interface SearchData extends SearchPage { query: string; page: number; has_next_page: boolean; results: SearchResult[]; delivery_location?: string | null }

export interface ComparisonItem { title: string; asin: string | null; rating: number | null; total_ratings: number | null; price: number | null; attributes: Record<string, string> }
export interface RelatedItem { asin: string; title: string | null; price: number | null }

export interface Product {
  asin: string;
  title: string;
  url: string;
  brand: string | null;
  price: number | null;
  original_price: number | null;
  /** True when `price` is a Prime-member-only price; everyone else pays the NEW buying option. */
  price_is_prime_only: boolean;
  original_price_type: string | null;
  currency: string;
  images: string[];
  rating: number | null;
  total_ratings: number | null;
  availability: string | null;
  is_prime: boolean | null;
  is_amazon_choice: boolean;
  is_best_seller: boolean;
  about: string[];
  description: string | null;
  product_details: Record<string, string>;
  categories: string[];
  /** `[]` for Amazon's own devices (Echo, Fire TV, Kindle), whose pages show no rank. */
  best_sellers_rank: { rank: number; category: string | null; node_id: string | null; url: string | null }[];
  sales_volume: string | null;
  has_variations: boolean;
  // catalog
  authors: { name: string; role: string | null; url: string | null }[];
  book_format: string | null;
  author_id: string | null;
  brand_store_url: string | null;
  brand_store_id: string | null;
  formats: { name: string; price: number | null; asin: string | null; used_from_price: number | null }[];
  category_path: { name: string; node_id: string | null }[];
  marketplace_id: string | null;
  product_type: string | null;
  editorial_reviews: string | null;
  about_author: string | null;
  // media
  parent_asin: string | null;
  variations: {
    count: number;
    dimensions: { key: string; name: string; values: { value: string; available: boolean | null }[] }[];
    items: { asin: string; attributes: Record<string, string>; url: string }[];
    selected: Record<string, string>;
  } | null;
  images_by_variant: Record<string, string[]>;
  image_variants: string[];
  videos: { title: string | null; url: string; thumbnail: string | null; duration_seconds: number | null; width: number | null; height: number | null }[];
  video_count: number | null;
  customer_videos: { title: string | null; creator: string | null; url: string }[];
  // offer
  buybox: { seller_id: string | null; seller_name: string | null; ships_from: string | null; is_sold_by_amazon: boolean | null; is_fulfilled_by_amazon: boolean | null; return_policy: string | null; seller_ratings_count: number | null } | null;
  unit_price: UnitPrice | null;
  savings_percent: number | null;
  buying_options: { type: 'NEW' | 'USED' | 'RENEWED' | 'PRIME'; price: number | null; condition_note: string | null }[];
  subscribe_save_price: number | null;
  points: Points | null;
  tax_included: boolean | null;
  offers_count: number | null;
  lowest_offer_price: number | null;
  lowest_offer_text: string | null;
  stock_left: number | null;
  condition: string | null;
  max_order_quantity: number | null;
  // promo
  coupon: string | null;
  promotions: string[];
  /** `ends_in` is Amazon's countdown text; `ends_at` its end time (ISO 8601 UTC), null when the countdown is not hours:minutes:seconds. */
  deal: { badge: string; ends_in: string | null; ends_at: string | null } | null;
  badges: string[];
  delivery: { text: string | null; date: string | null; price: string | null; fastest_text: string | null; cutoff: string | null; location: string | null } | null;
  payment_options: string[];
  service_badges: string[];
  price_hidden: boolean;
  gift_card_amounts: number[];
  // content
  aplus: { text: string | null; images: string[]; comparison: ComparisonItem[] } | null;
  brand_story: string | null;
  important_information: Record<string, string>;
  whats_in_the_box: string[];
  size_chart: Record<string, string>[];
  documents: { name: string; url: string }[];
  sustainability: string[];
  nutrition: Record<string, string>;
  energy_class: string | null;
  energy_label_url: string | null;
  product_sheet_url: string | null;
  durability_index: string | null;
  repairability_index: string | null;
  // related
  frequently_bought_together: RelatedItem[];
  related: { heading: string; items: (RelatedItem & { rating: number | null; total_ratings: number | null })[] }[];
  bundles: { title: string; price: number | null; savings_percent: number | null }[];
  newer_model: RelatedItem | null;
  brand_snapshot: { positive_percent: number | null; text: string } | null;
  sponsored_products: RelatedItem[];
  // reviews
  review_summary: string | null;
  review_aspects: { name: string; sentiment: 'positive' | 'negative' | 'mixed' | null; mentions: number | null }[];
  /** The delivery address Amazon applied; present when `delivery_zipcode` is passed. */
  delivery_location?: string | null;
  /** Present when `include_offers` is passed: the first page of offers, or the error that stopped it. */
  offers?: OffersData | { error: ErrorBody };
}

export interface ErrorBody { code: string; message: string }
/** A product, or the error for an ASIN that could not be fetched. */
export type ProductBatchItem = Product | { asin: string; error: ErrorBody };
export interface ProductBatch { results: ProductBatchItem[] }

export interface Review {
  review_id: string;
  title: string | null;
  body: string;
  rating: number | null;
  date: string | null;
  date_text: string | null;
  author: string | null;
  verified_purchase: boolean;
  helpful_votes: number | null;
  helpful_votes_text: string | null;
  country: string | null;
  review_url: string | null;
  author_id: string | null;
  author_url: string | null;
  author_avatar: string | null;
  variant: Record<string, string>;
  variant_asin: string | null;
  images: string[];
  language: string | null;
  translated_from: string | null;
  is_local: boolean | null;
}
export interface Aspect {
  name: string;
  display_name: string | null;
  mentions: number | null;
  sentiment: 'positive' | 'negative' | 'mixed' | null;
  summary: string | null;
  positive: number | null;
  negative: number | null;
  mentions_percent: number | null;
  snippets: { text: string; review_id: string | null }[];
}
export interface Reviews {
  asin: string;
  rating: number | null;
  total_ratings: number;
  rating_distribution: Record<'1' | '2' | '3' | '4' | '5', number> | null;
  customers_say: string | null;
  customers_say_ai_generated: boolean;
  aspects: Aspect[];
  customer_images: string[];
  top_reviews_available: boolean;
  top_reviews: Review[];
}

/** Every item carries details; if Amazon's second request for ranks after 30 fails, those items have only `rank`, `asin` and `url`. */
export interface BestSellerItem {
  rank: number;
  asin: string;
  url: string;
  title: string | null;
  image: string | null;
  price: number | null;
  currency: string;
  rating: number | null;
  total_ratings: number | null;
  image_large: string | null;
  points: Points | null;
  energy_class: string | null;
}
export interface BestSellersData { type: ListType; category: string; page: number; items: BestSellerItem[]; title: string | null; subcategories: Category[]; has_next_page: boolean }

export interface SellerProductsData extends SearchPage { seller_id: string; page: number; has_next_page: boolean; results: SearchResult[] }
export interface CategoryProductsData extends SearchPage { category: string; page: number; has_next_page: boolean; results: SearchResult[] }
export interface LookupData { identifier: string; corrected_query: string | null; results: SearchResult[] }

export interface Offer {
  is_pinned: boolean;
  condition: string | null;
  condition_note: string | null;
  price: number | null;
  original_price: number | null;
  currency: string;
  seller: { id: string | null; name: string | null; rating: number | null; positive_percent: number | null; ratings_count: number | null };
  ships_from: string | null;
  is_sold_by_amazon: boolean;
  is_fulfilled_by_amazon: boolean;
  is_prime: boolean | null;
  delivery: string | null;
  delivery_time: string | null;
  delivery_price: string | null;
  seller_url: string | null;
}
/** `total_offers` counts offers besides the featured one; `total_offers_with_featured` includes it. Both null after page 1. */
export interface OffersData { asin: string; page: number; total_offers: number | null; total_offers_with_featured: number | null; offers: Offer[]; delivery_zipcode?: string }

export interface Deal {
  deal_id: string | null;
  asin: string;
  title: string | null;
  image: string | null;
  deal_price: number | null;
  list_price: number | null;
  currency: string;
  savings_percent: number | null;
  deal_badge: string | null;
  percent_claimed: number | null;
  ends_at: string | null;
  url: string;
  coupon: { price: number | null; text: string | null; promo_id: string | null } | null;
}
export interface DealRefinement { id: 'departments' | 'brands' | string; name: string; options: { name: string; value: string }[] }
export interface DealsData { page: number; refinements: DealRefinement[]; deals: Deal[] }
export type OfferCondition = 'new' | 'used' | 'used_like_new' | 'used_very_good' | 'used_good' | 'used_acceptable';

export interface SellerProfile {
  seller_id: string;
  name: string;
  business_name: string | null;
  business_address: string | null;
  store_link: string | null;
  logo: string | null;
  rating: number | null;
  positive_percent_12m: number | null;
  ratings_count_12m: number | null;
  ratings_count_lifetime: number | null;
  star_distribution: Record<'1' | '2' | '3' | '4' | '5', number | null>;
}

export interface Category { name: string; node_id: string | null; path: string; url: string }
export interface CategoriesData { parent: string | null; categories: Category[] }
/** `alias` is the value `search` takes as `category`. */
export interface SearchCategoriesData { search_categories: { name: string; alias: string }[] }

export interface AutocompleteData { query: string; suggestions: string[] }

export interface SellerReview {
  rating: number | null;
  text: string | null;
  rater: string | null;
  /** YYYY-MM-DD, or null when the date can't be read; date_text keeps Amazon's wording. */
  date: string | null;
  date_text: string | null;
  is_suppressed: boolean;
  suppress_reason: string | null;
}
/** Pass next_cursor back as `cursor` for the next page; null on the last page. */
export interface SellerReviewsData { seller_id: string; reviews: SellerReview[]; next_cursor: string | null }

export interface InfluencerProduct { asin: string; image: string | null; price: number | null; currency: string; is_deal: boolean }
export interface InfluencerProfile {
  handle: string;
  name: string;
  description: string | null;
  image: string | null;
  url: string;
  is_top_creator: boolean;
  social_links: string[];
  trending_products: InfluencerProduct[];
}
export interface InfluencerPost {
  id: string;
  type: 'video';
  title: string | null;
  duration: string | null;
  thumbnail: string | null;
  video_url: string | null;
  url: string | null;
  is_pinned: boolean;
  /** ASINs the post features. */
  products: string[];
}
export interface InfluencerPostsData { handle: string; name: string; posts: InfluencerPost[] }

export interface InfluencerListItem { asin: string; brand: string | null; title: string | null; image: string | null; price: number | null; currency: string; url: string }
export interface InfluencerPostProductsData { handle: string; post_id: string; title: string | null; total_items: number | null; products: InfluencerListItem[] }

export interface PromoDetails {
  promo_id: string;
  title: string;
  banner: string | null;
  schedule: string | null;
  how_to_claim: string[];
  note: string | null;
  seller_id: string | null;
  url: string;
}

export interface RawPage { url: string; html: string }
