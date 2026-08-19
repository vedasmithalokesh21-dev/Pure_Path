let mealPlan = JSON.parse(localStorage.getItem('mealPlan')) || {};
let dailyFood = JSON.parse(localStorage.getItem('dailyFood')) || [];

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

function addMeal() {
    const mealType = document.getElementById('mealType').value;
    const day = document.getElementById('dayOfWeek').value;
    const mealName = document.getElementById('mealName').value.trim();
    
    if (!mealName) {
        showNotification('Please enter a meal name', 'error');
        return;
    }
    
    if (!mealPlan[day]) mealPlan[day] = {};
    mealPlan[day][mealType] = mealName;
    
    localStorage.setItem('mealPlan', JSON.stringify(mealPlan));
    document.getElementById('mealName').value = '';
    
    displayMealPlan();
    showNotification(`${mealName} added to ${day} ${mealType}`, 'success');
}

function generatePlan() {
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];
    
    days.forEach(day => {
        mealPlan[day] = {};
        mealTypes.forEach(type => {
            const meals = healthyMeals[type];
            mealPlan[day][type] = meals[Math.floor(Math.random() * meals.length)];
        });
    });
    
    localStorage.setItem('mealPlan', JSON.stringify(mealPlan));
    displayMealPlan();
    showNotification('Healthy meal plan generated for the week!', 'success');
}

function displayMealPlan() {
    const display = document.getElementById('planDisplay');
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    
    display.innerHTML = days.map(day => {
        const dayPlan = mealPlan[day] || {};
        return `
            <div style="margin: 1rem 0; padding: 1rem; background: rgba(102, 126, 234, 0.1); border-radius: 8px;">
                <h4 style="text-transform: capitalize; color: #667eea;">${day}</h4>
                <p><strong>Breakfast:</strong> ${dayPlan.breakfast || 'Not planned'}</p>
                <p><strong>Lunch:</strong> ${dayPlan.lunch || 'Not planned'}</p>
                <p><strong>Dinner:</strong> ${dayPlan.dinner || 'Not planned'}</p>
                <p><strong>Snack:</strong> ${dayPlan.snack || 'Not planned'}</p>
            </div>
        `;
    }).join('');
}

function logFood() {
    const foodItem = document.getElementById('foodItem').value.trim();
    const calories = parseInt(document.getElementById('calories').value);
    
    if (!foodItem || !calories) {
        showNotification('Please enter both food item and calories', 'error');
        return;
    }
    
    const foodEntry = {
        name: foodItem,
        calories: calories,
        time: new Date().toLocaleTimeString()
    };
    
    dailyFood.push(foodEntry);
    localStorage.setItem('dailyFood', JSON.stringify(dailyFood));
    
    document.getElementById('foodItem').value = '';
    document.getElementById('calories').value = '';
    
    updateNutritionStats();
    displayFoodLog();
    showNotification(`${foodItem} logged (${calories} calories)`, 'success');
}

function updateNutritionStats() {
    const totalCalories = dailyFood.reduce((sum, food) => sum + food.calories, 0);
    const calorieGoal = 2000;
    const percentage = Math.min((totalCalories / calorieGoal) * 100, 100);
    
    document.getElementById('totalCalories').textContent = totalCalories;
    document.getElementById('calorieProgress').style.width = percentage + '%';
    
    if (percentage >= 100) {
        showNotification('Daily calorie goal reached!', 'success');
    }
}

function displayFoodLog() {
    const display = document.getElementById('logDisplay');
    
    if (dailyFood.length === 0) {
        display.innerHTML = '<p style="color: #718096; font-style: italic;">No food logged today</p>';
        return;
    }
    
    display.innerHTML = dailyFood.map((food, index) => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; margin: 0.5rem 0; background: rgba(72, 187, 120, 0.1); border-radius: 5px;">
            <span>${food.name} (${food.calories} cal)</span>
            <span style="font-size: 0.8rem; color: #718096;">${food.time}</span>
        </div>
    `).join('');
}

function displayRecipes() {
    const grid = document.getElementById('recipeGrid');
    
    grid.innerHTML = recipes.map(recipe => `
        <div style="background: rgba(255,255,255,0.9); padding: 1.5rem; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <h4 style="color: #4a5568; margin-bottom: 1rem;">${recipe.name}</h4>
            <p style="color: #ed8936; font-weight: bold; margin-bottom: 1rem;">${recipe.calories} calories</p>
            <div style="margin-bottom: 1rem;">
                <strong>Ingredients:</strong>
                <ul style="margin-top: 0.5rem; padding-left: 1.5rem;">
                    ${recipe.ingredients.map(ing => `<li>${ing}</li>`).join('')}
                </ul>
            </div>
            <button onclick="addRecipeToMeal('${recipe.name}')" class="btn btn-secondary" style="width: 100%;">
                Add to Meal Plan
            </button>
        </div>
    `).join('');
}

function addRecipeToMeal(recipeName) {
    document.getElementById('mealName').value = recipeName;
    showNotification(`${recipeName} added to meal input`, 'success');
}

function checkNewDay() {
    const lastDate = localStorage.getItem('lastFoodDate');
    const today = new Date().toDateString();
    
    if (lastDate !== today) {
        dailyFood = [];
        localStorage.setItem('dailyFood', JSON.stringify(dailyFood));
        localStorage.setItem('lastFoodDate', today);
        updateNutritionStats();
        displayFoodLog();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    checkNewDay();
    displayMealPlan();
    updateNutritionStats();
    displayFoodLog();
    displayRecipes();
});