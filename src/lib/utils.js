import { format } from 'date-fns';

// Convert "stacks.crates.eggs" to total eggs
export const productionToEggs = (production) => {
  if (!production) return 0;
  const [stacks, crates, eggs] = production.split('.').map(Number);
  return (stacks || 0) * 360 + (crates || 0) * 30 + (eggs || 0);
};

// Convert total eggs to "stacks.crates.eggs"
export const eggsToProduction = (totalEggs) => {
  const stacks = Math.floor(totalEggs / 360);
  const remainingAfterStacks = totalEggs % 360;
  const crates = Math.floor(remainingAfterStacks / 30);
  const eggs = remainingAfterStacks % 30;
  return `${stacks}.${crates}.${eggs}`;
};

// Format date for display
export const formatDate = (date) => {
  if (!date) return '';
  return format(new Date(date), 'dd MMM yyyy');
};

// Format date for input fields
export const formatDateInput = (date) => {
  if (!date) return '';
  return format(new Date(date), 'yyyy-MM-dd');
};

// Format currency
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Format number with commas
export const formatNumber = (number) => {
  return new Intl.NumberFormat('en-IN').format(number);
};