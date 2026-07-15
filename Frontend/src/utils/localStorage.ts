import { User } from '../types';

export const getStoredUser = (): User | null => {
  const data = localStorage.getItem('userInfo');
  if (!data) return null;
  try {
    return JSON.parse(data) as User;
  } catch (error) {
    console.error('Error parsing stored user info', error);
    localStorage.removeItem('userInfo');
    return null;
  }
};

export const setStoredUser = (user: User): void => {
  try {
    localStorage.setItem('userInfo', JSON.stringify(user));
  } catch (error) {
    console.error('Error storing user info', error);
  }
};

export const removeStoredUser = (): void => {
  localStorage.removeItem('userInfo');
};
