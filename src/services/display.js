export const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const levels = ['Beginner', 'Intermediate', 'Advanced'];
export const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export function todayIndex() {
  return (new Date().getDay() + 6) % 7;
}

export function formatNumber(value, digits = 1) {
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: digits });
}
