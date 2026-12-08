export type UserRole = 'explorer' | 'restaurant_owner' | 'local_contributor' | 'admin';

export interface AuthUser {
  id: string;
  _id?: string;
  name: string;
  username: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  isEmailVerified: boolean;
  preferredLanguage: string;
  favouriteCuisines: string[];
  dietaryPreferences: string[];
  bio?: string;
}

export interface StateItem {
  _id: string;
  name: string;
  nativeName?: string;
  nativeScriptLanguage?: string;
  slug: string;
  type: 'state' | 'union_territory';
  region: string;
  capital: string;
  coordinates: [number, number];
  tagline: string;
  introduction: string;
  culinaryIdentity: string;
  culturalHistory: string;
  popularCategories: string[];
  localIngredients: string[];
  traditionalRecipesSummary: string[];
  seasonalFoods: { season: string; highlights: string[] }[];
  culturalFestivals: { name: string; foodTradition: string; month: string }[];
  lesserKnownSpecialities: string[];
  heroImage: string;
  accentColor: string;
  contentMaturity: 'curated' | 'developing';
  isFeatured: boolean;
  cityCount?: number;
  dishCount?: number;
  featuredCities?: { name: string; slug: string }[];
}

export interface CityItem {
  _id: string;
  name: string;
  nativeName?: string;
  slug: string;
  stateSlug?: string;
  stateName: string;
  country: string;
  isInternational: boolean;
  location: { type: 'Point'; coordinates: [number, number] };
  tagline: string;
  introduction: string;
  culinaryHeritage: string;
  signatureFlavours: string[];
  streetFoodHubs: string[];
  morningRituals?: string;
  festivals: string[];
  bestTimeToVisit: string;
  heroImage: string;
  contentMaturity: 'curated' | 'developing';
  isFeatured: boolean;
  state?: { _id: string; name: string; slug: string; region: string; type: string };
}

export interface DishItem {
  _id: string;
  name: string;
  regionalName?: string;
  alternateSpellings: string[];
  slug: string;
  state?: { _id: string; name: string; slug: string; region?: string };
  stateName: string;
  city?: { _id: string; name: string; slug: string };
  cityName?: string;
  categories: string[];
  description: string;
  ingredients: string[];
  preparationMethod: string[];
  cookingTechniques: string[];
  culturalSignificance: string;
  historicalBackground: string;
  originAndTraditions: string;
  seasonalAvailability: string[];
  festivalAssociations: string[];
  dietaryClassification: string;
  allergens: string[];
  spiceLevel: string;
  typicalPriceRangeInr: { min: number; max: number };
  images: string[];
  historicalVerificationStatus: 'verified' | 'pending_review' | 'oral_tradition_noted';
  isFeatured: boolean;
  isEndangeredTradition: boolean;
  sources?: SourceItem[];
  relatedDishes?: DishItem[];
}

export interface SourceItem {
  _id: string;
  title: string;
  authorOrOrigin: string;
  publicationOrArchive: string;
  year?: number;
  url?: string;
  epistemicCategory:
    | 'documented_historical_fact'
    | 'academic_research'
    | 'oral_tradition'
    | 'popular_legend'
    | 'community_contributed';
  excerpt: string;
  reliabilityNote?: string;
}

export interface RestaurantItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  heritageStory?: string;
  establishedYear?: number;
  categories: string[];
  cuisines: string[];
  photos: string[];
  address: string;
  landmark?: string;
  cityName: string;
  stateName: string;
  country: string;
  isInternational: boolean;
  location: { type: 'Point'; coordinates: [number, number] };
  specialityDishNames: string[];
  priceTier: string;
  averageCostForTwo: number;
  averageRating: number;
  reviewCount: number;
  deliveryAvailable: boolean;
  deliveryRadiusKm?: number;
  deliveryFeeInr: number;
  pickupAvailable: boolean;
  estimatedPrepMinutes: number;
  websiteUrl?: string;
  verificationStatus: 'pending' | 'verified' | 'sample_curated' | 'rejected';
  isSampleData: boolean;
  distanceKm?: number;
}

export interface MenuItemType {
  _id: string;
  restaurant: string;
  dish?: { _id: string; name: string; slug: string };
  name: string;
  regionalName?: string;
  description: string;
  category: string;
  priceInr: number;
  dietaryType: string;
  spiceLevel: string;
  variations: { name: string; priceDeltaInr: number }[];
  addOns: { name: string; priceInr: number }[];
  isSignature: boolean;
  isAvailable: boolean;
}

export interface CartType {
  _id?: string;
  restaurant?: {
    _id: string;
    name: string;
    slug: string;
    cityName: string;
    deliveryAvailable: boolean;
    deliveryFeeInr: number;
    pickupAvailable: boolean;
    estimatedPrepMinutes: number;
    isSampleData: boolean;
  };
  restaurantName?: string;
  items: {
    menuItem: string;
    name: string;
    basePriceInr: number;
    selectedVariation?: { name: string; priceDeltaInr: number };
    selectedAddOns: { name: string; priceInr: number }[];
    quantity: number;
    unitTotalInr: number;
    lineTotalInr: number;
  }[];
  subtotalInr: number;
}
