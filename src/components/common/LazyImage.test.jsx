/**
 * LazyImage Component Tests
 * Tests for lazy image loading and intersection observer
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import LazyImage from './LazyImage';

// Mock IntersectionObserver with a proper class
beforeEach(() => {
  class IntersectionObserverMock {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  
  global.IntersectionObserver = IntersectionObserverMock;
});

describe('LazyImage', () => {
  it('renders without crashing', () => {
    const { container } = render(<LazyImage src="/test-image.jpg" alt="Test" />);
    expect(container).toBeTruthy();
  });

  it('shows placeholder while loading', () => {
    const { container } = render(
      <LazyImage 
        src="/test-image.jpg" 
        alt="Test"
        className="test-image"
      />
    );
    
    // Check if placeholder exists (animate-pulse element)
    const placeholder = container.querySelector('.animate-pulse');
    expect(placeholder).toBeTruthy();
  });

  it('passes className to wrapper div', () => {
    const { container } = render(
      <LazyImage 
        src="/test-image.jpg" 
        alt="Test"
        className="custom-class"
      />
    );
    
    const wrapper = container.firstChild;
    expect(wrapper.classList.contains('custom-class')).toBe(true);
  });

  it('renders the wrapper div with relative positioning', () => {
    const { container } = render(
      <LazyImage 
        src="/test-image.jpg" 
        alt="Test"
      />
    );
    
    const wrapper = container.firstChild;
    expect(wrapper.classList.contains('relative')).toBe(true);
  });
});
