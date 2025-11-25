import React, { useState, useEffect, useRef} from 'react';
import {
  searchMeals,
  getRandomMeal,
  getMealById,
  getCategories,
  getMealsByCategory
} from './api.js';
import Trie from './trie';

export default function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [meals, setMeals] = useState([]);
  const [randomMeal, setRandomMeal] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMeal, setLoadingMeal] = useState(false);
  const [error, setError] = useState(null);

  const trieRef = useRef(null);
  const dbRef = useRef(null);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await getCategories();
        // backend returns { categories: [...] }
        setCategories(res?.categories || []);
      } catch (err) {
        console.error(err);
        setError('Failed to load categories');
      }
    })();
  }, []);
   useEffect(() => {
    (async () => {
      try {
        let names = [];
        try {
          const res = await fetch('/api/meals/all-names');
          if (res.ok) names = await res.json(); // ["Chicken Curry", ...]
        } catch {}

    
        if (!Array.isArray(names) || names.length === 0) {
          const catRes = await getCategories();
          const cats = catRes?.categories || [];

          for (const c of cats) {
            try {
              const m = await getMealsByCategory(c.name);
              const list = m?.meals || [];
              list.forEach(x => names.push(x.name));
            } catch {}
          }

          // Dedupe
          const seen = new Set();
          names = names.filter(n => {
            const k = n.toLowerCase();
            if (seen.has(k)) return false;
            seen.add(k);
            return true;
          });
        }

        const t = new Trie();
        t.buildFromList(names);
        trieRef.current = t;
      } catch (e) {
        console.warn("Trie build failed", e);
      }
    })();

    return () => {
      if (dbRef.current) clearTimeout(dbRef.current);
    };
  }, []);

  const handleSearch = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!searchTerm.trim()) return;
    setError('');
    setLoading(true);
    setSelectedCategory('');
    try {
      const res = await searchMeals(searchTerm.trim());
      setMeals(res?.meals || []);
    } catch (err) {
      console.error(err);
      setError('Failed to search meals');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = async (category) => {
    setSelectedCategory(category.name);
    setError('');
    setLoading(true);
    setSearchTerm('');
    try {
      const res = await getMealsByCategory(category.name);
      setMeals(res?.meals || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch meals by category');
    } finally {
      setLoading(false);
    }
  };

  const openMealDetail = async (id) => {
    setError('');
    setLoadingMeal(true);
    try {
      const res = await getMealById(id);
      setSelectedMeal(res?.meal || null);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch meal details');
    } finally {
      setLoadingMeal(false);
    }
  };

  const closeModal = () => {
    setSelectedMeal(null);
  };

  const handleRandomClick = async () => {
    setError('');
    setLoadingMeal(true);
    try {
      const res = await getRandomMeal();
      setSelectedMeal(res?.meal || null);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch random meal');
    } finally {
      setLoadingMeal(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>The MealDB Explorer</h1>
        <p>Discover recipes, categories, and random tasty ideas</p>
      </header>

      <div className="toolbar">

        <form onSubmit={handleSearch} className="searchBar" style={{ position: "relative", flex: 1 }}>
        <input
            className="search-input"
            placeholder="Search for meals..."
            value={searchTerm}
            onChange={(e) => {
            const v = e.target.value;
            setSearchTerm(v);

            if (dbRef.current) clearTimeout(dbRef.current);
            dbRef.current = setTimeout(() => {
                if (!v || !trieRef.current) {
                setSuggestions([]);
                return;
                }
                const s = trieRef.current.suggest(v, 6);
                setSuggestions(s);
            }, 120);
            }}
        />

        {/* dropdown */}
        {suggestions.length > 0 && (
            <ul className="suggestion-list">
            {suggestions.map((s, i) => (
                <li
                key={i}
                className="suggestion-item"
                onMouseDown={(e) => {
                    e.preventDefault();
                    setSearchTerm(s);
                    setSuggestions([]);
                    handleSearch();
                }}
                >
                {s}
                </li>
            ))}
            </ul>
        )}

  <button type="submit">Search</button>
</form>


        <button className="random-btn" onClick={handleRandomClick}>
          {loadingMeal ? 'Loading...' : "I'm feeling hungry"}
        </button>
      </div>

      <section className="layout">
        <aside className="sidebar">
          <h2>Categories</h2>
          {categories.length === 0 && <div className="muted">Loading....</div>}
          <ul className="category-list">
            {categories.map((cat) => (
              <li
                key={cat.id}
                className={cat.name === selectedCategory ? 'category active' : 'category'}
                onClick={() => handleCategoryClick(cat)}
              >
                {cat.name}
              </li>
            ))}
          </ul>
        </aside>

        <main className="main">
          {error && <div className="error">{error}</div>}
          {loading && <div className="muted">Loading meals...</div>}

          {!loading && meals && meals.length === 0 && !error && (
            <div className="muted">Use the search bar or pick a category to see meals.</div>
          )}

          <div className="meal-grid">
            {meals &&
              meals.map((meal) => (
                <MealCard key={meal.id} meal={meal} onClick={() => openMealDetail(meal.id)} />
              ))}
          </div>
        </main>
      </section>

      {selectedMeal && (
        <MealModal meal={selectedMeal} onClose={closeModal} loading={loadingMeal} />
      )}
    </div>
  );
}


function MealCard({ meal, onClick }) {
  return (
    <div className="meal-card" onClick={onClick}>
      
      {/* Thumbnail */}
      <div className="meal-thumb-wrapper">
        <img
          src={meal?.thumbnail || "/mnt/data/777b0f12-ff5f-4a15-a4f7-f4b2c7b5e73c.png"}
          alt={meal?.name || "Meal thumbnail"}
        />
      </div>

      {/* Info */}
      <div className="meal-info">
        <h3>{meal?.name || "Sample Meal"}</h3>
        {/* <p>
          {(meal?.area || "Turkish") + " • " + (meal?.category || "Lamb")}
        </p> */}

        {/* Footer */}
        <div className="card-footer">
          <button className="btn-primary">View recipe</button>
          <span className="muted">{meal?.time || "30–40 mins"}</span>
        </div>
      </div>

    </div>
  );
}

function MealModal({ meal, onClose, loading }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          ✕
        </button>
        {loading ? (
          <div className="muted">Loading...</div>
        ) : (
          <>
            <div className="modal-header">
              <img src={meal.thumbnail} alt={meal.name} />
              <div>
                <h2>{meal.name}</h2>
                <div className="meta">
                  {meal.category && <span className="chip">{meal.category}</span>}
                  {meal.area && <span className="chip secondary">{meal.area}</span>}
                  {meal.tags &&
                    meal.tags.map((tag) => (
                      <span key={tag} className="chip outline">
                        {tag}
                      </span>
                    ))}
                </div>
              </div>
            </div>

            <div className="modal-body">
              <div className="ingredients">
                <h3>Ingredients</h3>
                <ul>
                  {(meal.ingredients || []).map((item, idx) => (
                    <li key={idx}>
                      <strong>{item.ingredient}</strong>
                      {item.measure && ` – ${item.measure}`}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="instructions">
                <h3>Instructions</h3>
                <p>{meal.instructions}</p>
              </div>

              {meal.youtube && (
                <div className="youtube">
                  <h3>Video</h3>
                  <iframe
                    title="Recipe video"
                    src={meal.youtube.replace('watch?v=', 'embed/')}
                    allowFullScreen
                  />
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
