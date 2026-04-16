# 🍳 Recipe Finder

A beginner-friendly web application to search and view recipes. Find delicious recipes by simply searching for your favorite dish!

## Features

- 🔍 **Recipe Search** - Search for recipes by dish name
- 📱 **Responsive Design** - Works on desktop and mobile devices
- ⚡ **Fast Results** - Quick recipe fetching using Spoonacular API
- 🎨 **Clean UI** - User-friendly interface for easy navigation
- 🛡️ **CORS Enabled** - Secure cross-origin requests

## Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **API Integration**: Axios
- **Additional**: dotenv for environment variables, CORS middleware

## Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)
- API Key from [Spoonacular API](https://spoonacular.com/food-api)

## Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd recipe-finder
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Create a `.env` file in the root directory
   - Add your Spoonacular API key:
     ```
     API_KEY=your_api_key_here
     PORT=3000
     ```

## Usage

### Start the development server

```bash
npm start
```

The application will be available at `http://localhost:3000`

### For development with auto-reload

```bash
npm run dev
```

(Requires `nodemon` to be installed)

## Project Structure

```
recipe-finder/
├── public/
│   ├── index.html      # Main HTML file
│   ├── script.js       # Frontend JavaScript
│   └── style.css       # Styling
├── server.js           # Express server
├── package.json        # Project dependencies
├── .env                # Environment variables
└── README.md           # This file
```

## API Endpoints

### POST `/recipes`

Search for recipes by dish name

**Request:**
```json
{
  "dishName": "pasta"
}
```

**Response:**
```json
{
  "success": true,
  "recipes": [
    {
      "id": 123,
      "title": "Pasta Carbonara",
      "image": "image_url",
      ...
    }
  ]
}
```

## Getting Started

1. Search for a dish name in the search box
2. Click the "Search" button
3. View the recipes returned from the API
4. Click on a recipe to learn more details

## Troubleshooting

- **Port already in use**: Change the PORT in `.env` file
- **API key error**: Verify your Spoonacular API key is correct
- **CORS errors**: Check that the backend server is running

## Future Enhancements

- Favorite recipes feature
- Recipe filtering by diet/cuisine
- User ratings and reviews
- Recipe sharing functionality
- Saving recipes to a personal cookbook

## License

ISC

## Contributing

Feel free to fork this project and submit pull requests for any improvements!
