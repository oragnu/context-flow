import { describe, it, expect } from 'vitest';
import { cardStatusSchema, isValidTransition } from '../types/cardflow';

describe('Card State Machine', () => {
  describe('Status Validation', () => {
    it('should validate correct statuses', () => {
      expect(cardStatusSchema.safeParse('inbox').success).toBe(true);
      expect(cardStatusSchema.safeParse('focus').success).toBe(true);
      expect(cardStatusSchema.safeParse('completed').success).toBe(true);
    });

    it('should invalidate incorrect statuses', () => {
      expect(cardStatusSchema.safeParse('processed').success).toBe(false);
      expect(cardStatusSchema.safeParse('archived').success).toBe(false);
      expect(cardStatusSchema.safeParse('invalid').success).toBe(false);
    });
  });

  describe('Transition Logic', () => {
    it('should allow valid transitions', () => {
      expect(isValidTransition('inbox', 'focus')).toBe(true);
      expect(isValidTransition('focus', 'completed')).toBe(true);
      expect(isValidTransition('focus', 'inbox')).toBe(true);
      expect(isValidTransition('completed', 'focus')).toBe(true);
    });

    it('should allow self-transitions', () => {
      expect(isValidTransition('inbox', 'inbox')).toBe(true);
      expect(isValidTransition('focus', 'focus')).toBe(true);
      expect(isValidTransition('completed', 'completed')).toBe(true);
    });

    it('should disallow invalid transitions', () => {
      expect(isValidTransition('inbox', 'completed')).toBe(false);
      expect(isValidTransition('completed', 'inbox')).toBe(false);
    });
  });
});
