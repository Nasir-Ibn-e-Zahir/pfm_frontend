import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export const formatCurrency = (amount, currency = 'PKR') => {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export const formatNumber = (number) => {
  return new Intl.NumberFormat('en-IN').format(number || 0);
};

export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateLong = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatTime = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatPercentage = (value) => {
  const num = Number(value);
  if (isNaN(num)) return '0.00%';
  return `${num.toFixed(2)}%`;
};

export const getInitials = (name) => {
  if (!name) return 'PF';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

export const truncate = (str, length = 50) => {
  if (!str) return '';
  return str.length > length ? `${str.substring(0, length)}...` : str;
};

export const generateColor = (index) => {
  const colors = [
    '#22c55e', '#3b82f6', '#f59e0b', '#ef4444', 
    '#8b5cf6', '#ec4899', '#06b6d4', '#f97316',
    '#84cc16', '#14b8a6', '#6366f1', '#d946ef',
  ];
  return colors[index % colors.length];
};

export const classNames = (...classes) => {
  return classes.filter(Boolean).join(' ');
};

export const productionToEggs = (stacks, crates, looseEggs) => {
  return (parseInt(stacks) || 0) * 360 + (parseInt(crates) || 0) * 30 + (parseInt(looseEggs) || 0);
};

export const eggsToProduction = (totalEggs) => {
  const eggs = parseInt(totalEggs) || 0;
  const stacks = Math.floor(eggs / 360);
  const remainingAfterStacks = eggs % 360;
  const crates = Math.floor(remainingAfterStacks / 30);
  const looseEggs = remainingAfterStacks % 30;
  return { stacks, crates, looseEggs, formatted: `${stacks}.${crates}.${looseEggs}` };
};