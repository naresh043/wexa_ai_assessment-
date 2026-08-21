import * as authService from '../services/authService.js';

export async function signUp(request, response, next) {
  const { name, email, password, skillIds = [] } = request.body;
  if (!name?.trim() || !email?.includes('@') || !password || password.length < 8) {
    return response.status(400).json({ message: 'Enter your name, a valid email, and a password of at least 8 characters.' });
  }
  try { response.status(201).json(await authService.signUp({ name, email, password, skillIds })); } catch (error) { next(error); }
}

export async function signIn(request, response, next) {
  const { email, password } = request.body;
  if (!email || !password) return response.status(400).json({ message: 'Enter your email and password.' });
  try { response.json(await authService.signIn({ email, password })); } catch (error) { next(error); }
}
