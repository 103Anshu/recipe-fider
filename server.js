// Import required packages
const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config(); // Load environment variables from .env file

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY;

// Middleware setup
app.use(express.json()); // Parse JSON request bodies
app.use(cors()); // Enable CORS for cross-origin requests
app.use(express.static('public')); // Serve static files from 'public' folder

// Route: Search for recipes
// POST /recipes - Receives dish name and searches for recipes
app.post('/recipes', async (req, res) => {
    try {
        // Extract dish name from request body
        const { dishName } = req.body;

        // Validate input
        if (!dishName || dishName.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Please provide a dish name to search'
            });
        }

        // Check if API key is configured
        if (!API_KEY) {
            return res.status(500).json({
                success: false,
                message: 'API key not configured. Please add API_KEY to .env file'
            });
        }

        // Call Spoonacular API to search for recipes
        const response = await axios.get(
            'https://api.spoonacular.com/recipes/complexSearch',
            {
                params: {
                    query: dishName, // Search query
                    number: 8, // Limit to 8 recipes
                    addRecipeInformation: true, // Get additional info
                    apiKey: API_KEY
                }
            }
        );

        // Check if recipes were found
        if (response.data.results.length === 0) {
            return res.json({
                success: true,
                message: 'No recipes found for this search',
                recipes: []
            });
        }

        // Format recipe data for frontend
        const recipes = response.data.results.map(recipe => ({
            id: recipe.id,
            title: recipe.title,
            image: recipe.image,
            readyInMinutes: recipe.readyInMinutes || 'N/A',
            servings: recipe.servings || 'N/A',
            summary: recipe.summary || 'No description available'
        }));

        // Send formatted recipes to frontend
        res.json({
            success: true,
            recipes: recipes
        });

    } catch (error) {
        // Log error for debugging
        console.error('Error fetching recipes:', error.message);

        // Handle API rate limit errors
        if (error.response && error.response.status === 402) {
            return res.status(402).json({
                success: false,
                message: 'API limit reached. Please try again later.'
            });
        }

        // Handle other errors
        res.status(500).json({
            success: false,
            message: 'Error fetching recipes. Please try again.'
        });
    }
});

// Route: Get detailed recipe information
// GET /recipe/:id - Fetches full details of a specific recipe
app.get('/recipe/:id', async (req, res) => {
    try {
        // Extract recipe ID from URL parameter
        const { id } = req.params;

        // Validate input
        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Recipe ID is required'
            });
        }

        // Check if API key is configured
        if (!API_KEY) {
            return res.status(500).json({
                success: false,
                message: 'API key not configured'
            });
        }

        // Call Spoonacular API to get detailed recipe information
        const response = await axios.get(
            `https://api.spoonacular.com/recipes/${id}/information`,
            {
                params: {
                    apiKey: API_KEY
                }
            }
        );

        // Extract relevant data from API response
        const recipe = response.data;

        // Format ingredients list
        const ingredients = recipe.extendedIngredients.map(ingredient => ({
            name: ingredient.name,
            amount: ingredient.amount,
            unit: ingredient.unit,
            original: ingredient.original
        }));

        // Clean HTML tags from instructions (if present)
        const cleanInstructions = recipe.instructions
            ? recipe.instructions.replace(/<[^>]*>/g, '') // Remove HTML tags
            : 'Instructions not available';

        // Send formatted recipe details to frontend
        res.json({
            success: true,
            recipe: {
                id: recipe.id,
                title: recipe.title,
                image: recipe.image,
                readyInMinutes: recipe.readyInMinutes || 'N/A',
                servings: recipe.servings || 'N/A',
                cuisines: recipe.cuisines || [],
                dietTypes: recipe.diets || [],
                ingredients: ingredients,
                instructions: cleanInstructions,
                sourceUrl: recipe.sourceUrl
            }
        });

    } catch (error) {
        // Log error for debugging
        console.error('Error fetching recipe details:', error.message);

        // Handle errors
        res.status(500).json({
            success: false,
            message: 'Error fetching recipe details. Please try again.'
        });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`✓ Server running on http://localhost:${PORT}`);
    console.log(`✓ Frontend available at http://localhost:${PORT}`);
});
