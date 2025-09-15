import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Utility function to toggle theme
export function toggleTheme() {
  const htmlElement = document.documentElement;
  const isDark = htmlElement.classList.contains("dark");
  
  if (isDark) {
    htmlElement.classList.remove("dark");
    localStorage.setItem("theme", "light");
  } else {
    htmlElement.classList.add("dark");
    localStorage.setItem("theme", "dark");
  }
}

// Utility function to get current theme
export function getCurrentTheme(): "light" | "dark" {
  const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  
  if (savedTheme) {
    return savedTheme;
  }
  
  return systemPrefersDark ? "dark" : "light";
}

// Utility function to initialize theme
export function initializeTheme() {
  const theme = getCurrentTheme();
  const htmlElement = document.documentElement;
  
  if (theme === "dark") {
    htmlElement.classList.add("dark");
  } else {
    htmlElement.classList.remove("dark");
  }
}

// Utility function to parse tuple or number strings
export function parseTupleOrNumber(input: string): [number, number] | number | null {
  if (!input) return null;
  
  // Remove whitespace
  input = input.trim();
  
  // Handle single number
  if (/^\d+$/.test(input)) {
    return parseInt(input, 10);
  }
  
  // Handle tuple format: (1,2) or (1, 2) or 1,2
  const tupleMatch = input.match(/^\(?(\d+)\s*,\s*(\d+)\)?$/);
  if (tupleMatch) {
    return [parseInt(tupleMatch[1], 10), parseInt(tupleMatch[2], 10)];
  }
  
  // Handle array format: [1,2] or [1, 2]
  const arrayMatch = input.match(/^\[(\d+)\s*,\s*(\d+)\]$/);
  if (arrayMatch) {
    return [parseInt(arrayMatch[1], 10), parseInt(arrayMatch[2], 10)];
  }
  
  return null;
}

// Utility function to parse shape strings
export function parseShape(shapeStr: string): number[] | null {
  if (!shapeStr) return null;
  
  // Remove whitespace and common wrapping characters
  shapeStr = shapeStr.trim().replace(/[()]/g, '');
  
  // Handle various formats:
  // "1, 2, 3" or "1,2,3" or "(1, 2, 3)" or "[1, 2, 3]"
  const shapeMatch = shapeStr.match(/^[\[\(]?(.+?)[\]\)]?$/);
  if (shapeMatch) {
    const numbers = shapeMatch[1].split(',').map(s => s.trim()).map(Number);
    // Check if all numbers are valid
    if (numbers.every(n => !isNaN(n) && n >= 0)) {
      return numbers;
    }
  }
  
  return null;
}