const express= require('express');
const {
    searchMealsByName,
    getMealById,
    getRandomMeal,
    listCategories,
    listMealsByCategory 
}= require('./mealDbClient');

const router= express.Router();

router.get('/health', (req, res)=>{
    res.json({status:'ok'});
})


// // GET /api/meals/search?q=...

// // GET /api/meals/random

// // GET /api/meals/:id

// // GET /api/categories

// // GET /api/meals/category/:name

//GET /api/meals/search?q=chicken
router.get('/meals/search', async(req, res)=>{
      const q= (req.query.q || '').trim();
      if(!q){
           return res.status(400).json({error:'Query parameter "q" is required'});
      }
        try{ 
                const meals= await searchMealsByName(q);
                res.json({meals});
        } catch(err){
                console.error(err);
                res.status(500).json({error:'Failed to search meals'});
        }
});

// GET /api/meals/random

router.get('/meals/random', async(req, res)=>{
      try{
           const meal= await getRandomMeal();
              res.json({meal});
        } catch(err){
                console.error(err);
                res.status(500).json({error:'Failed to fetch random meal'});
        }
});

// GET /api/meals/:id
router.get('/meals/:id', async(req, res)=>{
      const id= req.params.id;

        try{
                const meal= await getMealById(id);

                if(!meal){
                        return res.status(404).json({error:'Meal not found'});
                }

                res.json({meal});
        } catch(err){
                console.error(err);
                res.status(500).json({error:'Failed to fetch meal by ID'});
        }

});

// GET /api/categories
router.get('/categories', async(req, res)=>{
      try{
              const categories= await listCategories();
                res.json({categories});
        } catch(err){
                console.error(err);
                res.status(500).json({error:'Failed to fetch categories'});

        }
});
//  GET /api/categories/:name/meals
router.get('/categories/:name/meals', async (req, res) => {
  const rawName = req.params.name;
  const name = decodeURIComponent(rawName || '').trim();
//   console.log('[GET /categories/:name/meals] name=', name);

  try {
    const meals = await listMealsByCategory(name);
    if (!meals || !Array.isArray(meals)) {
     // console.warn('[GET /categories/:name/meals] listMealsByCategory returned non-array', { name, meals });
      return res.json([]); // return empty array (200) instead of 404
    }
    return res.json({ meals });
  } catch (err) {
    // console.error('[GET /categories/:name/meals] error', { name, err: err.stack || err });
    return res.status(500).json({ error: 'Failed to fetch meals by category' });
  }
});
module.exports= router;
