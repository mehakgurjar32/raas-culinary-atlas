import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db';
import {
  City,
  CommunityPost,
  Contributor,
  Dish,
  District,
  FoodPassport,
  FoodStory,
  FoodTrail,
  Ingredient,
  MenuItem,
  Restaurant,
  Review,
  Source,
  State,
  User,
} from '../models';
import { CITIES_SEED, DISTRICTS_SEED } from './seedData/citiesDistrictsSeed';
import { DISHES_SEED, FOOD_STORIES_SEED, INGREDIENTS_SEED, SOURCES_SEED } from './seedData/culinarySeed';
import { FOOD_TRAILS_SEED, RESTAURANTS_SEED } from './seedData/restaurantsSeed';
import { STATES_SEED } from './seedData/statesSeed';

async function seed() {
  console.log('[RAAS Seed] Connecting to MongoDB...');
  await connectDatabase();

  // Clear existing seeded/collection documents cleanly for reproducible idempotent seeding
  await Promise.all([
    User.deleteMany({}),
    State.deleteMany({}),
    City.deleteMany({}),
    District.deleteMany({}),
    Source.deleteMany({}),
    Ingredient.deleteMany({}),
    Dish.deleteMany({}),
    FoodStory.deleteMany({}),
    Restaurant.deleteMany({}),
    MenuItem.deleteMany({}),
    FoodTrail.deleteMany({}),
    CommunityPost.deleteMany({}),
    Contributor.deleteMany({}),
    FoodPassport.deleteMany({}),
    Review.deleteMany({}),
  ]);

  // 1. Seed Demo Users across all 4 roles
  const [explorerHash, ownerHash, contribHash, adminHash] = await Promise.all([
    bcrypt.hash('RaasVoyager123!', 12),
    bcrypt.hash('RaasKitchen123!', 12),
    bcrypt.hash('RaasChronicler123!', 12),
    bcrypt.hash('RaasAdmin123!', 12),
  ]);

  const [explorer, owner, contributorUser, admin] = await User.create([
    {
      name: 'Aarav Mehra',
      username: 'aarav_voyager',
      email: 'explorer@raas.in',
      passwordHash: explorerHash,
      role: 'explorer',
      isEmailVerified: true,
      preferredLanguage: 'en',
      favouriteCuisines: ['Punjabi', 'Awadhi', 'Malabar'],
      dietaryPreferences: ['Vegetarian'],
      bio: 'Collecting forgotten regional grain & pickle stories across India.',
    },
    {
      name: 'Harpreet Singh Gill',
      username: 'katra_kitchens',
      email: 'owner@raas.in',
      passwordHash: ownerHash,
      role: 'restaurant_owner',
      isEmailVerified: true,
      preferredLanguage: 'pa',
      bio: 'Steward of traditional tandoor & courtyard heritage kitchens (Demo Account).',
    },
    {
      name: 'Meenakshi Sundaram',
      username: 'meenakshi_chronicles',
      email: 'contributor@raas.in',
      passwordHash: contribHash,
      role: 'local_contributor',
      isEmailVerified: true,
      preferredLanguage: 'ta',
      bio: 'Documenting Sangam culinary lore, grandmother recipes, and disappearing millet dishes.',
    },
    {
      name: 'RAAS Archivist Admin',
      username: 'raas_admin',
      email: 'admin@raas.in',
      passwordHash: adminHash,
      role: 'admin',
      isEmailVerified: true,
      preferredLanguage: 'en',
      bio: 'Platform moderator & historical citation reviewer.',
    },
  ]);

  await Contributor.create({
    user: contributorUser._id,
    displayName: 'Meenakshi Sundaram',
    region: 'Tamil Nadu & Kerala',
    specialty: 'Temple Kitchens & Dadi-Nani Heirloom Preserves',
    credentials: 'Verified Regional Culinary Chronicler',
    verified: true,
    verifiedAt: new Date(),
    verifiedBy: admin._id,
    contributionsCount: 2,
    bio: 'Oral historian recording heirloom family recipes across Madurai, Chettinad, and Palakkad.',
  });

  // 2. Seed all 28 States + 8 Union Territories (36 total)
  const stateDocs = await State.insertMany(
    STATES_SEED.map((s) => ({
      ...s,
      isSampleData: true,
    }))
  );
  const stateBySlug = new Map(stateDocs.map((s) => [s.slug, s]));
  console.log(`[RAAS Seed] Seeded ${stateDocs.length} States & Union Territories.`);

  // 3. Seed Cities (Curated Initial Cities + Beyond Borders)
  const cityDocs = await City.insertMany(
    CITIES_SEED.map((c) => {
      const st = c.stateSlug ? stateBySlug.get(c.stateSlug) : undefined;
      return {
        name: c.name,
        nativeName: c.nativeName,
        slug: c.slug,
        state: st?._id,
        stateSlug: st?.slug,
        stateName: c.stateName,
        country: c.country,
        isInternational: c.isInternational,
        location: { type: 'Point', coordinates: c.coordinates },
        tagline: c.tagline,
        introduction: c.introduction,
        culinaryHeritage: c.culinaryHeritage,
        signatureFlavours: c.signatureFlavours,
        streetFoodHubs: c.streetFoodHubs,
        morningRituals: c.morningRituals,
        festivals: c.festivals,
        bestTimeToVisit: c.bestTimeToVisit,
        heroImage: c.heroImage,
        galleryImages: [c.heroImage],
        contentMaturity: c.contentMaturity,
        isFeatured: c.isFeatured,
        isSampleData: true,
      };
    })
  );
  const cityBySlug = new Map(cityDocs.map((c) => [c.slug, c]));
  console.log(`[RAAS Seed] Seeded ${cityDocs.length} Cities (Domestic + Beyond Borders).`);

  // 4. Seed Districts
  const districtDocs = await District.insertMany(
    DISTRICTS_SEED.map((d) => ({
      name: d.name,
      slug: d.slug,
      state: stateBySlug.get(d.stateSlug)!._id,
      city: d.citySlug ? cityBySlug.get(d.citySlug)?._id : undefined,
      description: d.description,
      localProduce: d.localProduce,
      specialityDishes: d.specialityDishes,
      coordinates: d.coordinates,
      isSampleData: true,
    }))
  );
  console.log(`[RAAS Seed] Seeded ${districtDocs.length} Districts.`);

  // 5. Seed Historical & Academic Sources
  const sourceDocs = await Source.insertMany(
    SOURCES_SEED.map((s) => ({
      title: s.title,
      authorOrOrigin: s.authorOrOrigin,
      publicationOrArchive: s.publicationOrArchive,
      year: s.year,
      url: s.url,
      epistemicCategory: s.epistemicCategory,
      excerpt: s.excerpt,
      reliabilityNote: s.reliabilityNote,
      verifiedBy: admin._id,
      verificationStatus: 'approved',
      isSampleData: false,
    }))
  );
  const sourceByKey = new Map(SOURCES_SEED.map((s, idx) => [s.key, sourceDocs[idx]]));

  // 6. Seed Ingredients
  const ingredientDocs = await Ingredient.insertMany(
    INGREDIENTS_SEED.map((i) => ({
      name: i.name,
      regionalNames: i.regionalNames,
      slug: i.slug,
      category: i.category,
      originRegion: i.originRegion,
      states: i.stateSlugs.map((sl) => stateBySlug.get(sl)?._id).filter(Boolean),
      description: i.description,
      botanicalName: i.botanicalName,
      seasonality: i.seasonality,
      regionalUses: i.regionalUses,
      culinaryRole: i.culinaryRole,
      imageUrl: i.imageUrl,
      isSampleData: true,
    }))
  );
  const ingredientBySlug = new Map(ingredientDocs.map((i) => [i.slug, i]));

  // 7. Seed Dishes across all 11 Categories
  const dishDocs = await Dish.insertMany(
    DISHES_SEED.map((d) => {
      const st = stateBySlug.get(d.stateSlug)!;
      const ct = d.citySlug ? cityBySlug.get(d.citySlug) : undefined;
      return {
        name: d.name,
        regionalName: d.regionalName,
        alternateSpellings: d.alternateSpellings,
        slug: d.slug,
        state: st._id,
        stateName: st.name,
        city: ct?._id,
        cityName: ct?.name,
        categories: d.categories,
        description: d.description,
        ingredients: d.ingredients,
        ingredientRefs: d.ingredientSlugs.map((sl) => ingredientBySlug.get(sl)?._id).filter(Boolean),
        preparationMethod: d.preparationMethod,
        cookingTechniques: d.cookingTechniques,
        culturalSignificance: d.culturalSignificance,
        historicalBackground: d.historicalBackground,
        originAndTraditions: d.originAndTraditions,
        seasonalAvailability: d.seasonalAvailability,
        festivalAssociations: d.festivalAssociations,
        dietaryClassification: d.dietaryClassification,
        allergens: d.allergens,
        spiceLevel: d.spiceLevel,
        typicalPriceRangeInr: d.typicalPriceRangeInr,
        images: d.images,
        sources: d.sourceKeys.map((k) => sourceByKey.get(k)?._id).filter(Boolean),
        historicalVerificationStatus: d.historicalVerificationStatus,
        isFeatured: d.isFeatured,
        isEndangeredTradition: d.isEndangeredTradition,
        isSampleData: true,
      };
    })
  );
  const dishBySlug = new Map(dishDocs.map((d) => [d.slug, d]));

  // Link related dishes within same region
  for (const dish of dishDocs) {
    const related = dishDocs.filter((other) => String(other._id) !== String(dish._id) && String(other.state) === String(dish.state)).slice(0, 3);
    if (related.length > 0) {
      await Dish.findByIdAndUpdate(dish._id, { $set: { relatedDishes: related.map((r) => r._id) } });
    }
  }
  console.log(`[RAAS Seed] Seeded ${dishDocs.length} Heritage Dishes.`);

  // 8. Seed Food Stories (Chronicles)
  const storyDocs = await FoodStory.insertMany(
    FOOD_STORIES_SEED.map((fs) => ({
      title: fs.title,
      slug: fs.slug,
      subtitle: fs.subtitle,
      storyType: fs.storyType,
      epistemicClassification: fs.epistemicClassification,
      dish: fs.dishSlug ? dishBySlug.get(fs.dishSlug)?._id : undefined,
      state: fs.stateSlug ? stateBySlug.get(fs.stateSlug)?._id : undefined,
      city: fs.citySlug ? cityBySlug.get(fs.citySlug)?._id : undefined,
      eraOrCentury: fs.eraOrCentury,
      body: fs.body,
      keyTakeaways: fs.keyTakeaways,
      sources: fs.sourceKeys.map((k) => sourceByKey.get(k)?._id).filter(Boolean),
      verificationStatus: 'approved',
      reviewedBy: admin._id,
      reviewedAt: new Date(),
      author: contributorUser._id,
      heroImage: fs.heroImage,
      readTimeMinutes: fs.readTimeMinutes,
      isFeatured: fs.isFeatured,
      isSampleData: false,
    }))
  );
  console.log(`[RAAS Seed] Seeded ${storyDocs.length} Verified Food Chronicles.`);

  // 9. Seed Sample Restaurants & Menus (explicitly flagged isSampleData: true)
  const restaurantBySlug = new Map<string, (typeof Restaurant)['prototype']>();
  for (const r of RESTAURANTS_SEED) {
    const city = cityBySlug.get(r.citySlug)!;
    const rest = await Restaurant.create({
      name: r.name,
      slug: r.slug,
      owner: r.ownerEmail === 'owner@raas.in' ? owner._id : undefined,
      description: r.description,
      heritageStory: r.heritageStory,
      establishedYear: r.establishedYear,
      categories: r.categories,
      cuisines: r.cuisines,
      photos: r.photos,
      address: r.address,
      landmark: r.landmark,
      city: city._id,
      cityName: city.name,
      state: city.state,
      stateName: city.stateName,
      country: city.country,
      isInternational: city.isInternational,
      location: { type: 'Point', coordinates: r.coordinates },
      specialityDishes: r.specialityDishSlugs.map((sl) => dishBySlug.get(sl)?._id).filter(Boolean),
      specialityDishNames: r.specialityDishNames,
      priceTier: r.priceTier,
      averageCostForTwo: r.averageCostForTwo,
      averageRating: r.averageRating,
      reviewCount: r.reviewCount,
      deliveryAvailable: r.deliveryAvailable,
      deliveryRadiusKm: r.deliveryRadiusKm,
      deliveryFeeInr: r.deliveryFeeInr,
      pickupAvailable: r.pickupAvailable,
      estimatedPrepMinutes: r.estimatedPrepMinutes,
      verificationStatus: 'sample_curated',
      isSampleData: true,
      isActive: true,
      isFeatured: r.isFeatured,
    });
    restaurantBySlug.set(r.slug, rest);

    await MenuItem.insertMany(
      r.menu.map((m) => ({
        restaurant: rest._id,
        dish: m.dishSlug ? dishBySlug.get(m.dishSlug)?._id : undefined,
        name: m.name,
        regionalName: m.regionalName,
        description: m.description,
        category: m.category,
        priceInr: m.priceInr,
        dietaryType: m.dietaryType,
        spiceLevel: m.spiceLevel,
        variations: m.variations || [],
        addOns: m.addOns || [],
        isSignature: Boolean(m.isSignature),
        isAvailable: true,
        isSampleData: true,
      }))
    );

    await Review.create({
      user: explorer._id,
      targetType: 'restaurant',
      targetId: rest._id,
      rating: 5,
      title: 'Sample Review — Authentic Culinary Craft',
      comment: `Curated development sample review highlighting ${r.specialityDishNames[0] || 'signature dishes'} at ${r.name}.`,
      verifiedPurchase: false,
      moderationStatus: 'approved',
    });
  }
  console.log(`[RAAS Seed] Seeded ${RESTAURANTS_SEED.length} Sample Restaurants & Menus.`);

  // 10. Seed Curated Food Trails
  const trailDocs = await FoodTrail.insertMany(
    FOOD_TRAILS_SEED.map((t) => {
      const city = cityBySlug.get(t.citySlug)!;
      return {
        title: t.title,
        slug: t.slug,
        subtitle: t.subtitle,
        description: t.description,
        city: city._id,
        cityName: city.name,
        stateName: city.stateName,
        travelMode: t.travelMode,
        durationHours: t.durationHours,
        distanceKm: t.distanceKm,
        estimatedBudgetInr: t.estimatedBudgetInr,
        bestTimeOfDay: t.bestTimeOfDay,
        heroImage: t.heroImage,
        createdBy: contributorUser._id,
        isCurated: true,
        isPublic: true,
        savedCount: 18,
        isSampleData: true,
        stops: t.stops.map((st) => ({
          orderIndex: st.orderIndex,
          title: st.title,
          stopType: st.stopType,
          restaurant: st.restaurantSlug ? restaurantBySlug.get(st.restaurantSlug)?._id : undefined,
          recommendedDish: st.dishSlug ? dishBySlug.get(st.dishSlug)?._id : undefined,
          recommendedDishName: st.recommendedDishName,
          notes: st.notes,
          durationMinutes: st.durationMinutes,
          location: { type: 'Point', coordinates: st.coordinates },
        })),
      };
    })
  );
  console.log(`[RAAS Seed] Seeded ${trailDocs.length} Food Trails.`);

  // 11. Seed Community Posts (Dadi Nani's Kitchen, Forgotten Flavours, Food Diaries)
  await CommunityPost.insertMany([
    {
      author: contributorUser._id,
      postType: 'dadi_nani_kitchen',
      title: "Patti's Sun-Dried Vathal & Manathakkali Tamarind Kuzhambu",
      body: 'Every April on our Madurai terrace, my grandmother spread salted black nightshade berries (manathakkali) and turkey berries on crisp cotton saris until the summer sun locked in their bitter-earthy goodness for monsoon rice.',
      familyAttribution: "Recipe passed down from Smt. Rajalakshmi Patti (Madurai, c. 1952)",
      regionName: 'Madurai, Tamil Nadu',
      city: cityBySlug.get('madurai')?._id,
      state: stateBySlug.get('tamil-nadu')?._id,
      ingredientsList: ['Manathakkali Vathal', 'Aged Tamarind', 'Gingelly Oil', 'Shallots', 'Fenugreek Seeds', 'Karupatti'],
      cookingSteps: [
        'Temper mustard, fenugreek, and curry leaves in sesame oil.',
        'Fry sun-dried manathakkali berries gently until aromatic and crisp.',
        'Simmer with tamarind extract, sambar powder, and a pearl of palm jaggery until thick and glossy.',
      ],
      photos: ['https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=1000&q=80'],
      likes: [explorer._id, admin._id],
      moderationStatus: 'approved',
      isSampleData: true,
    },
    {
      author: explorer._id,
      postType: 'forgotten_flavour',
      title: 'Hunting for True Winter Black Carrot Kanji in Amritsar',
      body: 'Walking through Hall Bazaar on a brisk February morning, I found a clay matka tucked behind an old spice stall still fermenting heirloom Kali Gajar with fresh stone-ground mustard.',
      regionName: 'Amritsar, Punjab',
      city: cityBySlug.get('amritsar')?._id,
      state: stateBySlug.get('punjab')?._id,
      dish: dishBySlug.get('kali-gajar-kanji')?._id,
      ingredientsList: ['Heirloom Black Carrots', 'Crushed Rai', 'Kala Namak'],
      cookingSteps: ['Steep in winter sun for 5 days in earthenware.'],
      photos: ['https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80'],
      likes: [contributorUser._id],
      moderationStatus: 'approved',
      isSampleData: true,
    },
    {
      author: explorer._id,
      postType: 'food_diary',
      title: 'Dawn Fog & Kulhads of Saffron Malaiyyo in Thatheri Bazaar',
      body: 'At 6:45 AM in Varanasi, the foam sits like spiced snow inside warm clay cups. Watching the saffron threads bleed gold into dew-set milk froth is unforgettable.',
      regionName: 'Varanasi, Uttar Pradesh',
      city: cityBySlug.get('varanasi')?._id,
      state: stateBySlug.get('uttar-pradesh')?._id,
      dish: dishBySlug.get('banarasi-malaiyyo')?._id,
      photos: ['https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&w=1000&q=80'],
      likes: [contributorUser._id, owner._id],
      moderationStatus: 'approved',
      isSampleData: true,
    },
  ]);

  // 12. Seed Explorer Food Passport with starter stamps
  await FoodPassport.create({
    user: explorer._id,
    passportNumber: 'RAAS-IND-2026',
    stamps: [
      {
        stampCode: 'WELCOME-RAAS',
        title: 'Voyager Enrolled',
        subtitle: 'Entered the Culinary Atlas of India',
        regionName: 'India',
        stampType: 'milestone',
        motif: 'jharokha',
        earnedAt: new Date(),
      },
      {
        stampCode: 'CITY-AMRITSAR',
        title: 'Amritsar',
        subtitle: 'City Explored',
        regionName: 'Punjab',
        stampType: 'city',
        targetId: cityBySlug.get('amritsar')?._id,
        motif: 'compass',
        earnedAt: new Date(),
      },
      {
        stampCode: 'DISH-BANARASI-MALAIYYO',
        title: 'Banarasi Malaiyyo',
        subtitle: 'Forgotten Flavour Discovered',
        regionName: 'Uttar Pradesh',
        stampType: 'dish',
        targetId: dishBySlug.get('banarasi-malaiyyo')?._id,
        motif: 'thali',
        earnedAt: new Date(),
      },
    ],
    visitedStates: [stateBySlug.get('punjab')!._id, stateBySlug.get('uttar-pradesh')!._id],
    visitedCities: [cityBySlug.get('amritsar')!._id, cityBySlug.get('varanasi')!._id],
    dishesTried: [dishBySlug.get('amritsari-kulcha')!._id, dishBySlug.get('banarasi-malaiyyo')!._id],
    achievements: [
      {
        code: 'FIRST_VOYAGE',
        title: 'Keeper of the Atlas',
        description: 'Created your personal RAAS Food Passport.',
        unlockedAt: new Date(),
      },
      {
        code: 'FORGOTTEN_SEEKER',
        title: 'Seeker of Forgotten Flavours',
        description: 'Explored an endangered traditional regional dish.',
        unlockedAt: new Date(),
      },
    ],
    culinaryRank: 'Flavour Explorer',
  });

  console.log('[RAAS Seed] Complete! Demo credentials:');
  console.log('  Explorer:    explorer@raas.in / RaasVoyager123!');
  console.log('  Owner:       owner@raas.in / RaasKitchen123!');
  console.log('  Contributor: contributor@raas.in / RaasChronicler123!');
  console.log('  Admin:       admin@raas.in / RaasAdmin123!');
  await disconnectDatabase();
}

seed().catch((err) => {
  console.error('[RAAS Seed] Failed:', err);
  process.exit(1);
});
