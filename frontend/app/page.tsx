import { HomeClient } from '@/components/home/HomeClient';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function safeGet<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, { cache: 'no-store' });
    if (!res.ok) return fallback;
    const json = await res.json();
    return (json.data as T) ?? fallback;
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const [states, citiesRes, intlCitiesRes, dishesRes, storiesRes, restRes, trails, seasonal, postsRes] =
    await Promise.all([
      safeGet<never[]>('/atlas/states', []),
      safeGet<{ cities: never[] }>('/atlas/cities?isInternational=false&limit=32', { cities: [] }),
      safeGet<{ cities: never[] }>('/atlas/cities?isInternational=true&limit=6', { cities: [] }),
      safeGet<{ dishes: never[] }>('/atlas/dishes?limit=30', { dishes: [] }),
      safeGet<{ stories: never[] }>('/atlas/stories?limit=6', { stories: [] }),
      safeGet<{ restaurants: never[] }>('/restaurants?limit=9', { restaurants: [] }),
      safeGet<never[]>('/community/trails', []),
      safeGet<{ activeSeason: string; seasonalDishes: never[] }>('/atlas/seasonal', {
        activeSeason: 'Winter',
        seasonalDishes: [],
      }),
      safeGet<{ posts: never[] }>('/community/posts?limit=8', { posts: [] }),
    ]);

  return (
    <HomeClient
      data={{
        states,
        cities: citiesRes.cities,
        internationalCities: intlCitiesRes.cities,
        dishes: dishesRes.dishes,
        stories: storiesRes.stories,
        restaurants: restRes.restaurants,
        trails,
        seasonal,
        posts: postsRes.posts,
      }}
    />
  );
}
