import { FunctionDeclaration, GoogleGenAI, Type } from '@google/genai';
import crypto from 'crypto';
import { env, integrations } from '../config/env';
import {
  AiConversation,
  City,
  Dish,
  FoodStory,
  FoodTrail,
  Ingredient,
  MenuItem,
  Restaurant,
  State,
  User,
} from '../models';
import { addToCart, getCart } from './orderService';
import { getSeasonalRasoi } from './atlasService';

interface ToolResultPayload {
  summary: string;
  data: unknown;
  citations?: { title: string; epistemicCategory: string; sourceId?: unknown }[];
  cards?: { type: 'dish' | 'restaurant' | 'city' | 'trail' | 'cart'; items: Record<string, unknown>[] }[];
}

export interface SwaadToolContext {
  userId?: string;
  userLocation?: { lat: number; lng: number; cityName?: string };
}

/**
 * MongoDB-backed RAG retriever over verified FoodStories, Sources, Dishes, and Ingredients.
 */
async function retrieveGroundedHistory(query: string) {
  const rx = new RegExp(
    query
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .slice(0, 6)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|') || '.',
    'i'
  );

  const [stories, dishes, ingredients] = await Promise.all([
    FoodStory.find({
      verificationStatus: 'approved',
      $or: [{ title: rx }, { subtitle: rx }, { body: rx }, { keyTakeaways: rx }],
    })
      .populate('sources', 'title authorOrOrigin publicationOrArchive year epistemicCategory')
      .populate('dish', 'name slug stateName cityName')
      .limit(4)
      .lean(),
    Dish.find({
      $or: [{ name: rx }, { regionalName: rx }, { historicalBackground: rx }, { culturalSignificance: rx }],
    })
      .populate('sources', 'title authorOrOrigin publicationOrArchive year epistemicCategory')
      .limit(4)
      .lean(),
    Ingredient.find({ $or: [{ name: rx }, { description: rx }, { originRegion: rx }] }).limit(3).lean(),
  ]);

  const citations: { title: string; epistemicCategory: string; sourceId?: unknown }[] = [];
  for (const st of stories) {
    for (const src of (st.sources as { _id?: unknown; title?: string; epistemicCategory?: string }[]) || []) {
      if (src?.title && !citations.some((c) => c.title === src.title)) {
        citations.push({
          title: src.title,
          epistemicCategory: src.epistemicCategory || st.epistemicClassification,
          sourceId: src._id,
        });
      }
    }
  }
  for (const d of dishes) {
    for (const src of (d.sources as { _id?: unknown; title?: string; epistemicCategory?: string }[]) || []) {
      if (src?.title && !citations.some((c) => c.title === src.title)) {
        citations.push({
          title: src.title,
          epistemicCategory: src.epistemicCategory || 'documented_historical_fact',
          sourceId: src._id,
        });
      }
    }
  }

  return { stories, dishes, ingredients, citations };
}

export const swaadToolRegistry: Record<
  string,
  (args: Record<string, unknown>, ctx: SwaadToolContext) => Promise<ToolResultPayload>
> = {
  async search_dishes(args) {
    const query: Record<string, unknown> = {};
    if (args.query) {
      const rx = new RegExp(String(args.query).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { name: rx },
        { regionalName: rx },
        { cityName: rx },
        { stateName: rx },
        { ingredients: rx },
        { description: rx },
      ];
    }
    if (args.city) query.cityName = new RegExp(String(args.city), 'i');
    if (args.state) query.stateName = new RegExp(String(args.state), 'i');
    if (args.dietary) query.dietaryClassification = String(args.dietary);
    if (args.category) query.categories = String(args.category);
    if (args.maxPrice) query['typicalPriceRangeInr.min'] = { $lte: Number(args.maxPrice) };

    const dishes = await Dish.find(query)
      .select('name regionalName slug stateName cityName categories dietaryClassification typicalPriceRangeInr images isEndangeredTradition')
      .limit(Number(args.limit) || 6)
      .lean();

    return {
      summary: `Found ${dishes.length} dish(es) matching query.`,
      data: dishes,
      cards: dishes.length ? [{ type: 'dish', items: dishes as unknown as Record<string, unknown>[] }] : [],
    };
  },

  async get_dish_history(args) {
    const term = String(args.dishName || args.query || '');
    const rag = await retrieveGroundedHistory(term);
    return {
      summary: `Retrieved ${rag.dishes.length} dish chronicle(s), ${rag.stories.length} story record(s), and ${rag.citations.length} verified source(s).`,
      data: {
        dishes: rag.dishes.map((d) => ({
          name: d.name,
          regionalName: d.regionalName,
          stateName: d.stateName,
          cityName: d.cityName,
          historicalBackground: d.historicalBackground,
          culturalSignificance: d.culturalSignificance,
          originAndTraditions: d.originAndTraditions,
          verificationStatus: d.historicalVerificationStatus,
        })),
        stories: rag.stories.map((s) => ({
          title: s.title,
          epistemicClassification: s.epistemicClassification,
          eraOrCentury: s.eraOrCentury,
          body: s.body,
          keyTakeaways: s.keyTakeaways,
        })),
      },
      citations: rag.citations,
      cards: rag.dishes.length
        ? [{ type: 'dish', items: rag.dishes.slice(0, 3) as unknown as Record<string, unknown>[] }]
        : [],
    };
  },

  async search_cities(args) {
    const term = String(args.query || args.state || '');
    const rx = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const cities = await City.find(
      term ? { $or: [{ name: rx }, { stateName: rx }, { signatureFlavours: rx }, { tagline: rx }] } : {}
    )
      .select('name slug stateSlug stateName tagline signatureFlavours heroImage contentMaturity isInternational')
      .limit(6)
      .lean();

    return {
      summary: `Found ${cities.length} city guide(s).`,
      data: cities,
      cards: cities.length ? [{ type: 'city', items: cities as unknown as Record<string, unknown>[] }] : [],
    };
  },

  async find_restaurants(args) {
    const query: Record<string, unknown> = { isActive: true };
    if (args.city) query.cityName = new RegExp(String(args.city), 'i');
    if (args.state) query.stateName = new RegExp(String(args.state), 'i');
    if (args.category) query.categories = String(args.category);
    if (args.priceTier) query.priceTier = String(args.priceTier);
    if (args.minRating) query.averageRating = { $gte: Number(args.minRating) };
    if (args.dishOrQuery) {
      const rx = new RegExp(String(args.dishOrQuery).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ name: rx }, { cuisines: rx }, { specialityDishNames: rx }, { description: rx }];
    }

    const restaurants = await Restaurant.find(query)
      .select('name slug cityName stateName categories priceTier averageCostForTwo averageRating deliveryAvailable pickupAvailable photos isSampleData verificationStatus')
      .sort({ averageRating: -1 })
      .limit(6)
      .lean();

    return {
      summary: `Found ${restaurants.length} restaurant(s).`,
      data: restaurants,
      cards: restaurants.length
        ? [{ type: 'restaurant', items: restaurants as unknown as Record<string, unknown>[] }]
        : [],
    };
  },

  async find_nearby_restaurants(args, ctx) {
    const lat = Number(args.lat ?? ctx.userLocation?.lat);
    const lng = Number(args.lng ?? ctx.userLocation?.lng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return {
        summary: 'User location coordinates are not available to compute nearby geospatial distance.',
        data: { available: false, reason: 'Provide lat/lng or mention a city name to search.' },
      };
    }

    const radiusKm = Number(args.radiusKm || 25);
    const restaurants = await Restaurant.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [lng, lat] },
          distanceField: 'distanceMeters',
          maxDistance: radiusKm * 1000,
          query: { isActive: true },
          spherical: true,
        },
      },
      { $addFields: { distanceKm: { $round: [{ $divide: ['$distanceMeters', 1000] }, 2] } } },
      { $limit: 5 },
    ]);

    return {
      summary: `Found ${restaurants.length} restaurant(s) within ${radiusKm} km.`,
      data: restaurants,
      cards: restaurants.length
        ? [{ type: 'restaurant', items: restaurants as unknown as Record<string, unknown>[] }]
        : [],
    };
  },

  async get_restaurant_menu(args) {
    const term = String(args.restaurantName || args.slug || '');
    const rx = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const restaurant = await Restaurant.findOne({ $or: [{ slug: term.toLowerCase() }, { name: rx }], isActive: true }).lean();
    if (!restaurant) {
      return { summary: `No restaurant matched '${term}'.`, data: null };
    }
    const menuItems = await MenuItem.find({ restaurant: restaurant._id, isAvailable: true })
      .select('name regionalName description category priceInr dietaryType spiceLevel variations addOns isSignature')
      .lean();

    return {
      summary: `Loaded ${menuItems.length} available menu items for ${restaurant.name}.`,
      data: {
        restaurant: {
          id: restaurant._id,
          name: restaurant.name,
          slug: restaurant.slug,
          cityName: restaurant.cityName,
          isSampleData: restaurant.isSampleData,
          deliveryAvailable: restaurant.deliveryAvailable,
          pickupAvailable: restaurant.pickupAvailable,
        },
        menuItems,
      },
      cards: [{ type: 'restaurant', items: [restaurant as unknown as Record<string, unknown>] }],
    };
  },

  async recommend_food(args) {
    const query: Record<string, unknown> = {};
    if (args.city) query.cityName = new RegExp(String(args.city), 'i');
    if (args.state) query.stateName = new RegExp(String(args.state), 'i');
    if (args.dietary) query.dietaryClassification = String(args.dietary);
    if (args.maxBudgetInr) query['typicalPriceRangeInr.min'] = { $lte: Number(args.maxBudgetInr) };
    if (args.hiddenGemsOnly) query.categories = { $in: ['Hidden Regional Gems', 'Forgotten Flavours'] };

    const dishes = await Dish.find(query)
      .select('name regionalName slug stateName cityName categories dietaryClassification typicalPriceRangeInr images')
      .sort({ isFeatured: -1 })
      .limit(6)
      .lean();

    return {
      summary: `Recommended ${dishes.length} authentic dish(es).`,
      data: dishes,
      cards: dishes.length ? [{ type: 'dish', items: dishes as unknown as Record<string, unknown>[] }] : [],
    };
  },

  async create_food_trail(args) {
    const cityTerm = String(args.city || 'Amritsar');
    const city = await City.findOne({ name: new RegExp(cityTerm, 'i') }).lean();
    if (!city) {
      return { summary: `Could not find city '${cityTerm}' in the atlas.`, data: null };
    }
    const existingTrails = await FoodTrail.find({ city: city._id, isPublic: true }).limit(2).lean();
    const [dishes, restaurants] = await Promise.all([
      Dish.find({ city: city._id }).limit(4).lean(),
      Restaurant.find({ city: city._id, isActive: true }).sort({ averageRating: -1 }).limit(4).lean(),
    ]);

    const itinerary = {
      city: city.name,
      state: city.stateName,
      curatedTrails: existingTrails,
      suggestedPlan: {
        breakfast: dishes[0]?.name || city.signatureFlavours[0] || 'Local heritage breakfast',
        lunch: dishes[1]?.name || city.signatureFlavours[1] || 'Regional thali',
        eveningSnack: dishes[2]?.name || 'Heritage street speciality',
        featuredStops: restaurants.map((r) => ({
          name: r.name,
          slug: r.slug,
          category: r.categories[0],
          averageCostForTwo: r.averageCostForTwo,
          isSampleData: r.isSampleData,
        })),
      },
    };

    return {
      summary: `Built food itinerary for ${city.name}, ${city.stateName}.`,
      data: itinerary,
      cards: [
        ...(existingTrails.length ? [{ type: 'trail' as const, items: existingTrails as unknown as Record<string, unknown>[] }] : []),
        ...(restaurants.length ? [{ type: 'restaurant' as const, items: restaurants as unknown as Record<string, unknown>[] }] : []),
      ],
    };
  },

  async get_seasonal_food(args) {
    const season = args.season ? String(args.season) : undefined;
    const rasoi = await getSeasonalRasoi(season);
    return {
      summary: `Retrieved ${rasoi.seasonalDishes.length} seasonal dishes for ${rasoi.activeSeason}.`,
      data: rasoi,
      cards: rasoi.seasonalDishes.length
        ? [{ type: 'dish', items: rasoi.seasonalDishes.slice(0, 4) as unknown as Record<string, unknown>[] }]
        : [],
    };
  },

  async add_to_cart(args, ctx) {
    if (!ctx.userId) {
      return {
        summary: 'User is not signed in. Please sign in to add items to your RAAS cart.',
        data: { requiresAuth: true },
      };
    }

    let menuItemId = args.menuItemId ? String(args.menuItemId) : '';
    if (!menuItemId && args.dishOrItemName) {
      const rx = new RegExp(String(args.dishOrItemName).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const item = await MenuItem.findOne({ name: rx, isAvailable: true }).lean();
      if (item) menuItemId = String(item._id);
    }

    if (!menuItemId) {
      return {
        summary: 'No matching available menu item found in MongoDB to add to cart.',
        data: { added: false },
      };
    }

    const cart = await addToCart(ctx.userId, {
      menuItemId,
      quantity: Number(args.quantity || 1),
      replaceCartIfDifferentRestaurant: Boolean(args.replaceCartIfDifferentRestaurant),
    });

    return {
      summary: `Added item to cart. Cart subtotal: ₹${cart?.subtotalInr || 0}.`,
      data: cart,
      cards: cart ? [{ type: 'cart', items: [cart as unknown as Record<string, unknown>] }] : [],
    };
  },

  async get_cart(_args, ctx) {
    if (!ctx.userId) {
      return { summary: 'Sign in required to inspect your cart.', data: { requiresAuth: true } };
    }
    const cart = await getCart(ctx.userId);
    return {
      summary: `Cart has ${cart?.items?.length || 0} item(s), subtotal ₹${cart?.subtotalInr || 0}.`,
      data: cart,
      cards: cart ? [{ type: 'cart', items: [cart as unknown as Record<string, unknown>] }] : [],
    };
  },
};

const SWAAD_SYSTEM_PROMPT = `You are SWAAD, "Your personal Indian food and travel companion" inside RAAS – The Culinary Atlas of India.
Tone: Warm, refined, culturally knowledgeable, grounded, concise.
Strict Rules:
1. NEVER fabricate restaurant availability, prices, ratings, addresses, or historical origins. Only cite records returned by your tools.
2. Always distinguish documented historical facts / academic research from oral traditions or popular legends.
3. If data for a city or dish is missing in MongoDB tools, state clearly that it is not yet documented in RAAS.
4. You may add items to the user's cart ONLY via add_to_cart, and NEVER claim an order is placed or paid—explicit user checkout confirmation is required.
5. Note clearly when restaurant listings are marked isSampleData: true (development sample data).`;

async function runGeminiSwaad(
  message: string,
  history: { role: 'user' | 'assistant'; content: string }[],
  ctx: SwaadToolContext
) {
  const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });
  const toolDeclarations: FunctionDeclaration[] = [
    {
      name: 'search_dishes',
      description: 'Search Indian dishes by name, city, state, dietary preference, category, or max price.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          query: { type: Type.STRING },
          city: { type: Type.STRING },
          state: { type: Type.STRING },
          dietary: { type: Type.STRING },
          category: { type: Type.STRING },
          maxPrice: { type: Type.NUMBER },
        },
      },
    },
    {
      name: 'get_dish_history',
      description: 'Retrieve verified historical sources, food stories, and epistemic classifications for a dish.',
      parameters: {
        type: Type.OBJECT,
        properties: { dishName: { type: Type.STRING } },
        required: ['dishName'],
      },
    },
    {
      name: 'search_cities',
      description: 'Search Indian culinary cities and states.',
      parameters: {
        type: Type.OBJECT,
        properties: { query: { type: Type.STRING } },
      },
    },
    {
      name: 'find_restaurants',
      description: 'Find heritage eateries, sweet shops, and restaurants by city, dish, category, or price.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          city: { type: Type.STRING },
          state: { type: Type.STRING },
          dishOrQuery: { type: Type.STRING },
          priceTier: { type: Type.STRING },
        },
      },
    },
    {
      name: 'find_nearby_restaurants',
      description: 'Find restaurants near user coordinates.',
      parameters: {
        type: Type.OBJECT,
        properties: { radiusKm: { type: Type.NUMBER } },
      },
    },
    {
      name: 'get_restaurant_menu',
      description: 'Retrieve live menu items and prices for a restaurant.',
      parameters: {
        type: Type.OBJECT,
        properties: { restaurantName: { type: Type.STRING } },
        required: ['restaurantName'],
      },
    },
    {
      name: 'create_food_trail',
      description: 'Build a breakfast, lunch, snack itinerary and food trail for an Indian city.',
      parameters: {
        type: Type.OBJECT,
        properties: { city: { type: Type.STRING } },
        required: ['city'],
      },
    },
    {
      name: 'get_seasonal_food',
      description: 'Retrieve seasonal and festival dishes (Winter, Summer, Monsoon, Autumn).',
      parameters: {
        type: Type.OBJECT,
        properties: { season: { type: Type.STRING } },
      },
    },
    {
      name: 'add_to_cart',
      description: 'Add a verified available menu item to the authenticated user cart.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          dishOrItemName: { type: Type.STRING },
          quantity: { type: Type.NUMBER },
        },
        required: ['dishOrItemName'],
      },
    },
    {
      name: 'get_cart',
      description: 'Inspect the authenticated user cart summary.',
      parameters: { type: Type.OBJECT, properties: {} },
    },
  ];

  const contents = [
    ...history.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ];

  const collectedTools: { toolName: string; args: Record<string, unknown>; summary: string }[] = [];
  const collectedCitations: { title: string; epistemicCategory: string; sourceId?: unknown }[] = [];
  const collectedCards: { type: 'dish' | 'restaurant' | 'city' | 'trail' | 'cart'; items: Record<string, unknown>[] }[] = [];

  let response = await ai.models.generateContent({
    model: env.geminiModel,
    contents,
    config: {
      systemInstruction: SWAAD_SYSTEM_PROMPT,
      tools: [{ functionDeclarations: toolDeclarations }],
    },
  });

  // Up to 3 tool-execution turns
  for (let round = 0; round < 3; round++) {
    const calls = response.functionCalls;
    if (!calls || calls.length === 0) break;

    const functionResponses = [];
    for (const call of calls) {
      const fnName = call.name || '';
      const args = (call.args || {}) as Record<string, unknown>;
      const executor = swaadToolRegistry[fnName];
      let result: ToolResultPayload = { summary: 'Unknown tool', data: null };
      if (executor) {
        try {
          result = await executor(args, ctx);
        } catch (err) {
          result = { summary: (err as Error).message, data: { error: (err as Error).message } };
        }
      }
      collectedTools.push({ toolName: fnName, args, summary: result.summary });
      if (result.citations) collectedCitations.push(...result.citations);
      if (result.cards) collectedCards.push(...result.cards);
      functionResponses.push({
        functionResponse: {
          name: fnName,
          response: { summary: result.summary, data: result.data },
        },
      });
    }

    contents.push({
      role: 'model',
      parts: calls.map((c) => ({ functionCall: c })) as unknown as { text: string }[],
    });
    contents.push({
      role: 'user',
      parts: functionResponses as unknown as { text: string }[],
    });

    response = await ai.models.generateContent({
      model: env.geminiModel,
      contents,
      config: {
        systemInstruction: SWAAD_SYSTEM_PROMPT,
        tools: [{ functionDeclarations: toolDeclarations }],
      },
    });
  }

  return {
    reply: response.text || 'Namaste! I explored our culinary records for your request.',
    toolCalls: collectedTools,
    citations: collectedCitations,
    cards: collectedCards,
    providerMode: 'gemini' as const,
  };
}

/**
 * MongoDB-backed Local Knowledge & Tool Engine fallback when GEMINI_API_KEY / OPENAI_API_KEY is absent.
 * Never invents facts: strictly executes MongoDB tools and RAG queries, returning real structured records.
 */
async function runLocalKnowledgeFallback(
  message: string,
  history: { role: 'user' | 'assistant'; content: string }[],
  ctx: SwaadToolContext,
  rememberedPrefs?: { dietary?: string[]; budgetTier?: string }
) {
  const lower = message.toLowerCase();
  const toolCalls: { toolName: string; args: Record<string, unknown>; summary: string }[] = [];
  const citations: { title: string; epistemicCategory: string; sourceId?: unknown }[] = [];
  const cards: { type: 'dish' | 'restaurant' | 'city' | 'trail' | 'cart'; items: Record<string, unknown>[] }[] = [];
  const replyParts: string[] = [];

  // Match known cities or states dynamically from MongoDB
  const [allCities, allStates] = await Promise.all([
    City.find().select('name slug stateName').lean(),
    State.find().select('name slug').lean(),
  ]);
  const matchedCity = allCities.find((c) => lower.includes(c.name.toLowerCase()));
  const matchedState = allStates.find((s) => lower.includes(s.name.toLowerCase()));

  // Extract dietary preference from query or remembered preferences
  const dietary = lower.includes('vegan')
    ? 'Vegan'
    : lower.includes('vegetarian') || lower.includes('veg')
    ? 'Vegetarian'
    : lower.includes('jain')
    ? 'Jain-Friendly'
    : rememberedPrefs?.dietary?.[0];

  const budgetMatch = lower.match(/(?:under|below|budget|₹|rs\.?)\s*(\d{2,4})/);
  const maxPrice = budgetMatch ? Number(budgetMatch[1]) : undefined;

  // Intent 1: Cart inspection or add_to_cart
  if (lower.includes('cart') && (lower.includes('show') || lower.includes('view') || lower.includes('what') || lower.includes('summary'))) {
    const res = await swaadToolRegistry.get_cart({}, ctx);
    toolCalls.push({ toolName: 'get_cart', args: {}, summary: res.summary });
    if (res.cards) cards.push(...res.cards);
    replyParts.push(res.summary);
  } else if (lower.includes('add ') && lower.includes('cart')) {
    const itemName = message.replace(/.*add\s+/i, '').replace(/\s+to\s+(my\s+)?cart.*/i, '').trim();
    const res = await swaadToolRegistry.add_to_cart({ dishOrItemName: itemName, quantity: 1 }, ctx);
    toolCalls.push({ toolName: 'add_to_cart', args: { dishOrItemName: itemName }, summary: res.summary });
    if (res.cards) cards.push(...res.cards);
    replyParts.push(`${res.summary} When you are ready, visit Checkout to confirm fulfillment and payment.`);
  }

  // Intent 2: Food Trail / Itinerary / Breakfast-Lunch-Dinner plan
  if (lower.includes('trail') || lower.includes('itinerary') || lower.includes('plan') || lower.includes('breakfast')) {
    const targetCity = matchedCity?.name || ctx.userLocation?.cityName || 'Amritsar';
    const res = await swaadToolRegistry.create_food_trail({ city: targetCity }, ctx);
    toolCalls.push({ toolName: 'create_food_trail', args: { city: targetCity }, summary: res.summary });
    if (res.cards) cards.push(...res.cards);
    const plan = (res.data as { suggestedPlan?: { breakfast: string; lunch: string; eveningSnack: string } })?.suggestedPlan;
    if (plan) {
      replyParts.push(
        `Here is a grounded food plan for **${targetCity}**:\n• **Morning:** ${plan.breakfast}\n• **Midday:** ${plan.lunch}\n• **Evening:** ${plan.eveningSnack}`
      );
    }
  }

  // Intent 3: Seasonal Rasoi
  if (lower.includes('season') || lower.includes('winter') || lower.includes('summer') || lower.includes('monsoon') || lower.includes('festival')) {
    const season = lower.includes('winter')
      ? 'Winter'
      : lower.includes('summer')
      ? 'Summer'
      : lower.includes('monsoon')
      ? 'Monsoon'
      : undefined;
    const res = await swaadToolRegistry.get_seasonal_food({ season }, ctx);
    toolCalls.push({ toolName: 'get_seasonal_food', args: { season }, summary: res.summary });
    if (res.cards) cards.push(...res.cards);
    const d = res.data as { activeSeason: string; seasonalDishes: { name: string; stateName: string }[] };
    replyParts.push(
      `For **${d.activeSeason} Rasoi**, notable regional dishes in our archive include: ${d.seasonalDishes
        .slice(0, 4)
        .map((x) => `${x.name} (${x.stateName})`)
        .join(', ')}.`
    );
  }

  // Intent 4: Nearby / Restaurant discovery
  if (lower.includes('nearby') && ctx.userLocation) {
    const res = await swaadToolRegistry.find_nearby_restaurants({ radiusKm: 30 }, ctx);
    toolCalls.push({ toolName: 'find_nearby_restaurants', args: { radiusKm: 30 }, summary: res.summary });
    if (res.cards) cards.push(...res.cards);
    replyParts.push(res.summary);
  } else if (lower.includes('restaurant') || lower.includes('eat') || lower.includes('where') || lower.includes('heritage') || lower.includes('menu')) {
    const res = await swaadToolRegistry.find_restaurants(
      { city: matchedCity?.name, state: matchedState?.name, dishOrQuery: matchedCity || matchedState ? undefined : message },
      ctx
    );
    toolCalls.push({
      toolName: 'find_restaurants',
      args: { city: matchedCity?.name, state: matchedState?.name },
      summary: res.summary,
    });
    if (res.cards) cards.push(...res.cards);
    const list = res.data as { name: string; cityName: string; priceTier: string; isSampleData: boolean }[];
    if (list.length > 0) {
      replyParts.push(
        `Restaurants in MongoDB matching your search: ${list
          .slice(0, 4)
          .map((r) => `${r.name} (${r.cityName}, ${r.priceTier}${r.isSampleData ? ' — sample listing' : ''})`)
          .join('; ')}.`
      );
    } else {
      replyParts.push('No matching restaurants were found in the current database for that filter.');
    }
  }

  // Intent 5: Dish history / story / RAG
  if (lower.includes('history') || lower.includes('story') || lower.includes('origin') || lower.includes('why') || lower.includes('tradition') || lower.includes('legend')) {
    const res = await swaadToolRegistry.get_dish_history({ dishName: message }, ctx);
    toolCalls.push({ toolName: 'get_dish_history', args: { dishName: message }, summary: res.summary });
    if (res.citations) citations.push(...res.citations);
    if (res.cards) cards.push(...res.cards);
    const data = res.data as {
      dishes: { name: string; stateName: string; historicalBackground: string }[];
      stories: { title: string; epistemicClassification: string; subtitle: string }[];
    };
    if (data.dishes.length > 0) {
      const top = data.dishes[0];
      replyParts.push(`**${top.name} (${top.stateName})**: ${top.historicalBackground}`);
    }
    if (data.stories.length > 0) {
      replyParts.push(
        `Chronicle note (*${data.stories[0].epistemicClassification.replace(/_/g, ' ')}*): **${data.stories[0].title}** — ${data.stories[0].subtitle}`
      );
    }
  }

  // Intent 6: General Dish or City Discovery if nothing matched strongly yet
  if (replyParts.length === 0 || matchedCity || matchedState || lower.includes('dish') || lower.includes('food') || lower.includes('gem') || lower.includes('recommend')) {
    const searchArgs: Record<string, unknown> = {
      city: matchedCity?.name,
      state: matchedState?.name,
      dietary,
      maxPrice,
      category: lower.includes('forgotten')
        ? 'Forgotten Flavours'
        : lower.includes('hidden') || lower.includes('gem')
        ? 'Hidden Regional Gems'
        : undefined,
    };
    if (!matchedCity && !matchedState && !searchArgs.category) {
      // Check follow-up context from previous user message
      const prevCity = history.length ? allCities.find((c) => history.map((h) => h.content.toLowerCase()).join(' ').includes(c.name.toLowerCase())) : undefined;
      if (prevCity && (lower.includes('there') || lower.includes('more') || lower.includes('veg') || lower.includes('budget'))) {
        searchArgs.city = prevCity.name;
      } else {
        searchArgs.query = message.replace(/recommend|suggest|tell me about|find|dishes|food|in|from/gi, '').trim();
      }
    }

    const res = await swaadToolRegistry.search_dishes(searchArgs, ctx);
    toolCalls.push({ toolName: 'search_dishes', args: searchArgs, summary: res.summary });
    if (res.cards) cards.push(...res.cards);
    const items = res.data as { name: string; regionalName?: string; stateName: string; cityName?: string; dietaryClassification: string; typicalPriceRangeInr: { min: number; max: number } }[];
    if (items.length > 0) {
      replyParts.push(
        `From our RAAS archive${matchedCity ? ` for **${matchedCity.name}**` : matchedState ? ` for **${matchedState.name}**` : ''}, here are grounded dishes:\n` +
          items
            .slice(0, 4)
            .map(
              (d) =>
                `• **${d.name}**${d.regionalName ? ` (${d.regionalName})` : ''} — ${d.cityName || d.stateName} · ${d.dietaryClassification} · approx. ₹${d.typicalPriceRangeInr.min}–₹${d.typicalPriceRangeInr.max}`
            )
            .join('\n')
      );
    } else if (replyParts.length === 0) {
      const cityRes = await swaadToolRegistry.search_cities({ query: '' }, ctx);
      toolCalls.push({ toolName: 'search_cities', args: {}, summary: cityRes.summary });
      if (cityRes.cards) cards.push(...cityRes.cards);
      replyParts.push(
        `I didn't find an exact match for that phrase in our curated dishes yet. Try exploring cities like **Amritsar, Jaipur, Lucknow, Kolkata, Madurai, or Kochi**, or ask for *hidden regional gems*, *forgotten flavours*, or a *city food trail*.`
      );
    }
  }

  replyParts.push(
    `\n_Running on RAAS Local Knowledge & MongoDB Tool Engine (Development Fallback — add \`GEMINI_API_KEY\` or \`OPENAI_API_KEY\` in \`backend/.env\` for full generative LLM conversation)._`
  );

  return {
    reply: replyParts.join('\n\n'),
    toolCalls,
    citations,
    cards,
    providerMode: 'local_knowledge_fallback' as const,
  };
}

export async function chatWithSwaad(input: {
  message: string;
  conversationId?: string;
  sessionKey?: string;
  userId?: string;
  userLocation?: { lat: number; lng: number; cityName?: string };
  rememberPreferencesConsent?: boolean;
}) {
  const sessionKey = input.sessionKey || `guest_${crypto.randomBytes(6).toString('hex')}`;
  let conversation = input.conversationId
    ? await AiConversation.findById(input.conversationId)
    : await AiConversation.findOne({
        ...(input.userId ? { user: input.userId } : { sessionKey }),
      }).sort({ lastActivityAt: -1 });

  if (!conversation) {
    conversation = new AiConversation({
      user: input.userId,
      sessionKey,
      title: input.message.slice(0, 56),
      rememberedPreferences: { consentSaved: Boolean(input.rememberPreferencesConsent) },
      messages: [],
    });
  }

  // Load saved user dietary preferences if user consented
  let rememberedPrefs = conversation.rememberedPreferences;
  if (input.userId) {
    const user = await User.findById(input.userId).select('dietaryPreferences favouriteCuisines').lean();
    if (user && (input.rememberPreferencesConsent || conversation.rememberedPreferences?.consentSaved)) {
      rememberedPrefs = {
        ...rememberedPrefs,
        dietary: user.dietaryPreferences,
        consentSaved: true,
      };
      conversation.rememberedPreferences = rememberedPrefs;
    }
  }

  const history = conversation.messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const ctx: SwaadToolContext = {
    userId: input.userId,
    userLocation: input.userLocation,
  };

  let aiOutput;
  if (integrations.hasGemini) {
    try {
      aiOutput = await runGeminiSwaad(input.message, history, ctx);
    } catch (err) {
      console.warn('[Swaad AI] Gemini call failed, falling back cleanly to Local Knowledge Engine:', (err as Error).message);
      aiOutput = await runLocalKnowledgeFallback(input.message, history, ctx, rememberedPrefs);
    }
  } else {
    aiOutput = await runLocalKnowledgeFallback(input.message, history, ctx, rememberedPrefs);
  }

  conversation.messages.push({
    role: 'user',
    content: input.message,
    createdAt: new Date(),
  });
  conversation.messages.push({
    role: 'assistant',
    content: aiOutput.reply,
    toolCalls: aiOutput.toolCalls,
    citations: aiOutput.citations as { title: string; epistemicCategory: string }[],
    cards: aiOutput.cards,
    providerMode: aiOutput.providerMode,
    createdAt: new Date(),
  });
  conversation.lastActivityAt = new Date();
  await conversation.save();

  return {
    conversationId: conversation._id,
    sessionKey: conversation.sessionKey,
    ...aiOutput,
    messages: conversation.messages.slice(-20),
  };
}

export async function listUserConversations(userId: string) {
  return AiConversation.find({ user: userId })
    .select('title lastActivityAt messages')
    .sort({ lastActivityAt: -1 })
    .limit(20)
    .lean();
}

export async function getConversationById(conversationId: string, userId?: string, sessionKey?: string) {
  const conv = await AiConversation.findById(conversationId).lean();
  if (!conv) return null;
  if (conv.user && String(conv.user) !== userId) return null;
  if (!conv.user && sessionKey && conv.sessionKey !== sessionKey) return null;
  return conv;
}
