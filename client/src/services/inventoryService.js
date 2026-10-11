import api from './api';

export async function fetchIngredients() {
  const response = await api.get('/inventory/ingredients');
  return response;
}

export async function fetchRecipes() {
  const response = await api.get('/inventory/recipes');
  return response;
}

export async function saveRecipeBOM(recipeData) {
  const response = await api.post('/inventory/recipes', recipeData);
  return response;
}

export async function fetchStockMovements(limit = 100) {
  const response = await api.get('/inventory/stock-movements', { params: { limit } });
  return response;
}
