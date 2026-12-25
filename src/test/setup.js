import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock canvas-confetti (jsdom has no real canvas animation)
vi.mock('canvas-confetti', () => ({
  default: vi.fn()
}));

// Mock window.open
if (typeof window !== 'undefined') {
  window.open = vi.fn();
}
