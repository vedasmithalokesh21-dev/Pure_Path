let mealPlan = {};
let dailyFood = [];

const healthyMeals = {
    breakfast: ['Oatmeal with berries', 'Greek yogurt parfait', 'Avocado toast', 'Smoothie bowl', 'Egg white omelet'],
    lunch: ['Quinoa salad', 'Grilled chicken wrap', 'Vegetable soup', 'Buddha bowl', 'Salmon salad'],
    dinner: ['Baked salmon with vegetables', 'Lean beef stir-fry', 'Vegetarian pasta', 'Grilled chicken breast', 'Lentil curry'],
    snack: ['Mixed nuts', 'Apple with almond butter', 'Greek yogurt', 'Vegetable sticks', 'Protein smoothie']
};

const recipes = [
    { name: 'Mediterranean Quinoa Bowl', calories: 450, ingredients: ['Quinoa', 'Chickpeas', 'Cucumber', 'Tomatoes', 'Feta cheese'] },
    { name: 'Grilled Salmon with Asparagus', calories: 380, ingredients: ['Salmon fillet', 'Asparagus', 'Lemon', 'Olive oil'] },
    { name: 'Vegetable Stir-Fry', calories: 320, ingredients: ['Broccoli', 'Bell peppers', 'Carrots', 'Tofu', 'Soy sauce'] },
    { name: 'Overnight Oats', calories: 280, ingredients: ['Oats', 'Almond milk', 'Chia seeds', 'Berries', 'Honey'] }
];

async function fetchMeals() {
    try {
        const res = await fetch('/api/meal');
        const data = await res.json();
        if (data.success) {
            dailyFood = (data.meals || []).map(m => ({
                name: m.food_items,
                calories: parseInt(m.calories) || 0,
                mealType: m.meal_type
            }));
            updateNutritionStats();
            displayFoodLog();
        }
    } catch (e) {
        console.warn('API error fetching meal plan:', e);
    }
}

async function logFood() {
    const foodItem = document.getElementById('foodItem').value.trim();
    const calories = parseInt(document.getElementById('calories').value);
    
    if (!foodItem || !calories) {
        if (typeof showNotification === 'function') showNotification('Please enter food item and calories', 'error');
        return;
    }
    
    try {
        const res = await fetch('/api/meal', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mealType: 'Meal',
                foodItems: foodItem,
                calories: calories
            })
        });
        const data = await res.json();
        if (data.success) {
            document.getElementById('foodItem').value = '';
            document.getElementById('calories').value = '';
            fetchMeals();
            if (typeof showNotification === 'function') showNotification(`${foodItem} logged (${calories} calories)`, 'success');
        }
    } catch (err) {
        console.error('Error logging food:', err);
    }
}

function updateNutritionStats() {
    const totalCalories = dailyFood.reduce((sum, food) => sum + (food.calories || 0), 0);
    const calorieGoal = 2000;
    const percentage = Math.min((totalCalories / calorieGoal) * 100, 100);
    
    const totalElem = document.getElementById('totalCalories');
    const progElem = document.getElementById('calorieProgress');
    
    if (totalElem) totalElem.textContent = totalCalories;
    if (progElem) progElem.style.width = percentage + '%';
}

function displayFoodLog() {
    const display = document.getElementById('logDisplay');
    if (!display) return;
    
    if (dailyFood.length === 0) {
        display.innerHTML = '<p style="color: #718096; font-style: italic;">No food logged today</p>';
        return;
    }
    
    display.innerHTML = dailyFood.map((food) => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; margin: 0.5rem 0; background: rgba(72, 187, 120, 0.1); border-radius: 5px;">
            <span>${escapeHtml(food.name)} (${food.calories} cal)</span>
        </div>
    `).join('');
}

function displayRecipes() {
    const grid = document.getElementById('recipeGrid');
    if (!grid) return;
    
    grid.innerHTML = recipes.map(recipe => `
        <div style="background: rgba(255,255,255,0.9); padding: 1.5rem; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <h4 style="color: #4a5568; margin-bottom: 1rem;">${escapeHtml(recipe.name)}</h4>
            <p style="color: #ed8936; font-weight: bold; margin-bottom: 1rem;">${recipe.calories} calories</p>
            <div style="margin-bottom: 1rem;">
                <strong>Ingredients:</strong>
                <ul style="margin-top: 0.5rem; padding-left: 1.5rem;">
                    ${recipe.ingredients.map(ing => `<li>${escapeHtml(ing)}</li>`).join('')}
                </ul>
            </div>
            <button onclick="addRecipeToMeal('${recipe.name}', ${recipe.calories})" class="btn btn-secondary" style="width: 100%;">
                Add to Meal Log
            </button>
        </div>
    `).join('');
}

function addRecipeToMeal(recipeName, calories) {
    const foodElem = document.getElementById('foodItem');
    const calElem = document.getElementById('calories');
    if (foodElem) foodElem.value = recipeName;
    if (calElem) calElem.value = calories;
    if (typeof showNotification === 'function') showNotification(`${recipeName} selected`, 'success');
}

document.addEventListener('DOMContentLoaded', function() {
    fetchMeals();
    displayRecipes();
});