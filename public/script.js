// ============================================
// RECIPE FINDER - JAVASCRIPT
// ============================================

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const recipesGrid = document.getElementById('recipesGrid');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorContainer = document.getElementById('errorContainer');
const errorMessage = document.getElementById('errorMessage');
const noResultsMessage = document.getElementById('noResultsMessage');
const recipeModal = document.getElementById('recipeModal');
const closeModalBtn = document.getElementById('closeModaBtn');

// Store all recipes for reference
let allRecipes = [];

// ============================================
// EVENT LISTENERS
// ============================================

// Search button click event
searchBtn.addEventListener('click', handleSearch);

// Enter key in search input
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

// Close modal when X button is clicked
closeModalBtn.addEventListener('click', closeModal);

// Close modal when clicking outside the modal content
window.addEventListener('click', (e) => {
    if (e.target === recipeModal) {
        closeModal();
    }
});

// Tab switching in modal
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', switchTab);
});

// ============================================
// MAIN SEARCH FUNCTION
// ============================================

/**
 * Handles the search action
 * Gets the search input value and fetches recipes from backend
 */
async function handleSearch() {
    // Get search query from input
    const dishName = searchInput.value.trim();

    // Validate input
    if (!dishName) {
        showError('Please enter a dish name to search');
        return;
    }

    // Show loading spinner
    showLoading(true);
    clearMessages();

    try {
        // Fetch recipes from backend
        const response = await fetch('/recipes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                dishName: dishName
            })
        });

        // Parse the response
        const data = await response.json();

        // Hide loading spinner
        showLoading(false);

        // Check if request was successful
        if (!data.success) {
            showError(data.message || 'Failed to fetch recipes');
            return;
        }

        // Check if recipes were found
        if (data.recipes.length === 0) {
            noResultsMessage.style.display = 'block';
            recipesGrid.innerHTML = '';
            return;
        }

        // Store recipes and display them
        allRecipes = data.recipes;
        displayRecipes(data.recipes);

    } catch (error) {
        showLoading(false);
        console.error('Search error:', error);
        showError('Error searching recipes. Please try again.');
    }
}

// ============================================
// DISPLAY RECIPES IN GRID
// ============================================

/**
 * Displays recipes in a card grid format
 * @param {Array} recipes - Array of recipe objects
 */
function displayRecipes(recipes) {
    // Clear grid
    recipesGrid.innerHTML = '';

    // Create and add recipe card for each recipe
    recipes.forEach(recipe => {
        const recipeCard = createRecipeCard(recipe);
        recipesGrid.appendChild(recipeCard);
    });
}

// ============================================
// CREATE RECIPE CARD
// ============================================

/**
 * Creates a recipe card element
 * @param {Object} recipe - Recipe object with id, title, image, etc.
 * @returns {HTMLElement} - Recipe card element
 */
function createRecipeCard(recipe) {
    // Create main card container
    const card = document.createElement('div');
    card.className = 'recipe-card';

    // Clean HTML tags from summary
    const cleanSummary = recipe.summary
        ? recipe.summary.replace(/<[^>]*>/g, '').substring(0, 100) + '...'
        : 'No description available';

    // Add card HTML content
    card.innerHTML = `
    <img src="${recipe.image}" alt="${recipe.title}" class="recipe-image" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
    <div class="recipe-content">
      <h3 class="recipe-title">${recipe.title}</h3>
      <div class="recipe-meta">
        <span class="meta-item">⏱️ ${recipe.readyInMinutes} mins</span>
        <span class="meta-item">👥 ${recipe.servings} servings</span>
      </div>
      <p class="recipe-description">${cleanSummary}</p>
      <button class="view-details-btn">View Details</button>
    </div>
  `;

    // Add click event to "View Details" button
    const viewDetailsBtn = card.querySelector('.view-details-btn');
    viewDetailsBtn.addEventListener('click', () => {
        fetchAndShowRecipeDetails(recipe.id);
    });

    return card;
}

// ============================================
// FETCH RECIPE DETAILS
// ============================================

/**
 * Fetches detailed recipe information from backend
 * @param {number} recipeId - ID of the recipe
 */
async function fetchAndShowRecipeDetails(recipeId) {
    try {
        // Show loading state
        showLoading(true);

        // Fetch recipe details from backend
        const response = await fetch(`/recipe/${recipeId}`);
        const data = await response.json();

        showLoading(false);

        // Check if request was successful
        if (!data.success) {
            showError('Failed to fetch recipe details');
            return;
        }

        // Display recipe details in modal
        displayRecipeModal(data.recipe);

    } catch (error) {
        showLoading(false);
        console.error('Error fetching recipe details:', error);
        showError('Error loading recipe details. Please try again.');
    }
}

// ============================================
// DISPLAY RECIPE MODAL
// ============================================

/**
 * Displays recipe details in a modal
 * @param {Object} recipe - Recipe object with full details
 */
function displayRecipeModal(recipe) {
    // Update modal image
    document.getElementById('modalRecipeImage').src = recipe.image;

    // Update modal title
    document.getElementById('modalRecipeTitle').textContent = recipe.title;

    // Update cooking time
    document.getElementById('modalCookTime').textContent =
        recipe.readyInMinutes ? `${recipe.readyInMinutes} mins` : 'N/A';

    // Update servings
    document.getElementById('modalServings').textContent = recipe.servings || 'N/A';

    // Update source link
    const sourceLink = document.getElementById('sourceLink');
    sourceLink.href = recipe.sourceUrl || '#';

    // Display ingredients
    displayIngredients(recipe.ingredients);

    // Display instructions
    displayInstructions(recipe.instructions);

    // Reset to ingredients tab
    switchTabToIngredients();

    // Show modal
    recipeModal.style.display = 'block';
}

// ============================================
// DISPLAY INGREDIENTS
// ============================================

/**
 * Displays ingredients list in the modal
 * @param {Array} ingredients - Array of ingredient objects
 */
function displayIngredients(ingredients) {
    const ingredientsList = document.getElementById('ingredientsList');
    ingredientsList.innerHTML = '';

    // Add each ingredient to the list
    ingredients.forEach(ingredient => {
        const li = document.createElement('li');
        // Format: "amount unit name"
        li.textContent = `${ingredient.amount} ${ingredient.unit} ${ingredient.name}`;
        ingredientsList.appendChild(li);
    });
}

// ============================================
// DISPLAY INSTRUCTIONS
// ============================================

/**
 * Displays cooking instructions in the modal
 * @param {string} instructions - Recipe instructions text
 */
function displayInstructions(instructions) {
    const instructionsText = document.getElementById('instructionsText');

    // If instructions contain step numbers, format them nicely
    if (instructions && instructions.includes('.')) {
        // Split by periods and create numbered list
        const steps = instructions.split('.').filter(s => s.trim());
        instructionsText.innerHTML = steps
            .map((step, index) => `<p><strong>Step ${index + 1}:</strong> ${step.trim()}</p>`)
            .join('');
    } else {
        // Display as plain text
        instructionsText.textContent = instructions || 'Instructions not available';
    }
}

// ============================================
// MODAL TAB SWITCHING
// ============================================

/**
 * Handles tab switching in the modal
 * @param {Event} e - Click event
 */
function switchTab(e) {
    const tabName = e.target.getAttribute('data-tab');

    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab content
    document.getElementById(tabName).classList.add('active');

    // Add active class to clicked button
    e.target.classList.add('active');
}

/**
 * Switch to ingredients tab (called on modal open)
 */
function switchTabToIngredients() {
    document.getElementById('ingredients').classList.add('active');
    document.getElementById('instructions').classList.remove('active');
    document.querySelectorAll('.tab-btn')[0].classList.add('active');
    document.querySelectorAll('.tab-btn')[1].classList.remove('active');
}

// ============================================
// CLOSE MODAL
// ============================================

/**
 * Closes the recipe details modal
 */
function closeModal() {
    recipeModal.style.display = 'none';
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Shows or hides the loading spinner
 * @param {boolean} show - Whether to show the spinner
 */
function showLoading(show) {
    if (show) {
        loadingSpinner.style.display = 'block';
    } else {
        loadingSpinner.style.display = 'none';
    }
}

/**
 * Shows error message
 * @param {string} message - Error message to display
 */
function showError(message) {
    errorMessage.textContent = message;
    errorContainer.style.display = 'block';
}

/**
 * Clears all messages and results
 */
function clearMessages() {
    errorContainer.style.display = 'none';
    noResultsMessage.style.display = 'none';
    recipesGrid.innerHTML = '';
}

// ============================================
// INITIALIZATION
// ============================================

/**
 * Focus on search input when page loads
 */
window.addEventListener('load', () => {
    searchInput.focus();
});
