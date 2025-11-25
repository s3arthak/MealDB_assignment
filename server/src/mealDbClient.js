const LRUCache = require('./cache');

const BASE_URL = process.env.MEALDB_BASE_URL || 'https://www.themealdb.com/api/json/v1';
const API_KEY = process.env.MEALDB_API_KEY || '1';

const maxSize= Number(process.env.CACHE_MAX_SIZE || 100);
const ttlMs= Number(process.env.CACHE_TTL_MS || 5 *60*1000); //5 min

const cache = new LRUCache(maxSize, ttlMs);

async function fetchFromMealDb(path, searchParams={}) {

     const url = new URL(`${BASE_URL}/${API_KEY}/${path}`);
     Object.entries(searchParams).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
            url.searchParams.set(k, v);
        }
     });
     
     const cacheKey= url.toString();

    if (path !== 'random.php') {
        const cached = cache.get(cacheKey);
        if (cached) return cached;
    }

     const res= await fetch(url);
     if(!res.ok){
           throw new Error (`TheMealDB HTTP ${res.status}`);
     }

     const data= await res.json();

    if (path !== 'random.php') {
        cache.set(cacheKey, data);
    }

     
     return data;

}


// simplifity into obj
function mapMealSummary(meal){
       return {
            id: meal.idMeal,
            name: meal.strMeal,
            category: meal.strCategory,
            area: meal.strArea,
            thumbnail: meal.strMealThumb
       };
}

function mapMealDetail(meal){
if(!meal) return null;
const ingredients=[];
for(let i=1; i<=20; i++){
      const ing= meal[`strIngredient${i}`];
      const measure= meal[`strMeasure${i}`];
        if(ing && ing.trim() !==''){
            ingredients.push({ 
            ingredient: ing.trim(),
            measure: (measure|| '').trim()
        });     
     }       
}
 return {
        id: meal.idMeal,
        name: meal.strMeal,
        category: meal.strCategory,
        area: meal.strArea,
        instructions: meal.strInstructions,
        thumbnail: meal.strMealThumb,
        youtube: meal.strYoutube,
        source: meal.strSource,
        tags: meal.strTags ? meal.strTags.split(',').map(t => t.trim()) : [],
        ingredients
  };
}

async function searchMealsByName(query) {
    const data = await fetchFromMealDb('search.php', { s: query });
    const meals = data.meals || [];
    return meals.map(mapMealSummary);
}
 
async function getMealById(id){ 
        const data= await fetchFromMealDb('lookup.php', {i: id});       
        if(!data.meals || data.meals.length===0) return null;
        return mapMealDetail(data.meals[0]);
}

async function getRandomMeal(){
      const data= await fetchFromMealDb('random.php');
      if(!data.meals || data.meals.length===0) return null;
      return mapMealDetail(data.meals[0]);
}

async function listCategories() { 
    const data = await fetchFromMealDb('categories.php'); 
    const categories = data.categories || [];
     return categories.map(cat => ({
         id: cat.idCategory, 
         name: cat.strCategory,
         thumbnail: cat.strCategoryThumb,
         description: cat.strCategoryDescription 
    })); }

async function listMealsByCategory(categoryName) {
     const data = await fetchFromMealDb('filter.php', { c: categoryName });
      const meals = data.meals || []; 
      return meals.map(meal => ({
         id: meal.idMeal,
          name: meal.strMeal, 
          thumbnail: meal.strMealThumb 
    })); }

module.exports = {
  searchMealsByName,
  getRandomMeal,
  getMealById,
  listCategories,
  listMealsByCategory
};



