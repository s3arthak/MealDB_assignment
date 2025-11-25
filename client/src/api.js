const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

export async function getMeals(query) {
  const res = await fetch(`${API_BASE}/meals/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Failed to fetch meals');
  }
  return await res.json();
}

export async function searchMeals(query) {
  const res = await fetch(`${API_BASE}/meals/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Failed to fetch meals');
  }
  return await res.json();
}

export async function getRandomMeal() {
  const res = await fetch(`${API_BASE}/meals/random`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Failed to fetch random meal');
  }
  return await res.json();
}

export async function getMealById(id) {
  const res = await fetch(`${API_BASE}/meals/${id}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Failed to fetch meal by id');
  }
  return await res.json();
}

export async function getCategories() {
  const res = await fetch(`${API_BASE}/categories`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Failed to fetch categories');
  }
  return await res.json();
}

export async function getMealsByCategory(category) {
  const res = await fetch(`${API_BASE}/categories/${encodeURIComponent(category)}/meals`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Failed to fetch meals by category');
  }
  return await res.json();
}
