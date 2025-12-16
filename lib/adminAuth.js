import { getUserFromToken } from './auth';
import User from './models/User';

export const isAdmin = async (token) => {
  if (!token) return false;
  
  const userId = await getUserFromToken(token);
  if (!userId) return false;

  const user = await User.findById(userId);
  if (!user || user.role !== 'admin') return false;

  return true;
};

export const getAdminUser = async (token) => {
  if (!token) return null;
  
  const userId = await getUserFromToken(token);
  if (!userId) return null;

  const user = await User.findById(userId);
  if (!user || user.role !== 'admin') return null;

  return user;
};