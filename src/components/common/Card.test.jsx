/**
 * Card Component Tests
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Card from './Card';

describe('Card Component', () => {
  it('renders children correctly', () => {
    render(<Card>Test Content</Card>);
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('applies default variant styles', () => {
    const { container } = render(<Card>Content</Card>);
    const card = container.firstChild;
    expect(card.className).toContain('bg-gray-800');
    expect(card.className).toContain('border-gray-700');
  });

  it('applies primary variant styles', () => {
    const { container } = render(<Card variant="primary">Content</Card>);
    const card = container.firstChild;
    expect(card.className).toContain('bg-primary-500/10');
    expect(card.className).toContain('border-primary-500/30');
  });

  it('applies hover effects by default', () => {
    const { container } = render(<Card>Content</Card>);
    const card = container.firstChild;
    expect(card.className).toContain('hover:shadow-lg');
  });

  it('disables hover effects when hover is false', () => {
    const { container } = render(<Card hover={false}>Content</Card>);
    const card = container.firstChild;
    expect(card.className).not.toContain('hover:shadow-lg');
  });

  it('applies medium padding by default', () => {
    const { container } = render(<Card>Content</Card>);
    const card = container.firstChild;
    expect(card.className).toContain('p-4');
  });

  it('applies small padding when specified', () => {
    const { container } = render(<Card padding="small">Content</Card>);
    const card = container.firstChild;
    expect(card.className).toContain('p-3');
  });

  it('applies large padding when specified', () => {
    const { container } = render(<Card padding="large">Content</Card>);
    const card = container.firstChild;
    expect(card.className).toContain('p-6');
  });

  it('applies no padding when specified', () => {
    const { container } = render(<Card padding="none">Content</Card>);
    const card = container.firstChild;
    expect(card.className).toContain('p-0');
  });

  it('makes card clickable when onClick is provided', () => {
    const handleClick = vi.fn();
    const { container } = render(<Card onClick={handleClick}>Content</Card>);
    const card = container.firstChild;
    
    expect(card.className).toContain('cursor-pointer');
    fireEvent.click(card);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not add cursor-pointer when onClick is not provided', () => {
    const { container } = render(<Card>Content</Card>);
    const card = container.firstChild;
    expect(card.className).not.toContain('cursor-pointer');
  });

  it('applies custom className', () => {
    const { container } = render(<Card className="custom-class">Content</Card>);
    const card = container.firstChild;
    expect(card.className).toContain('custom-class');
  });

  it('applies all variant styles correctly', () => {
    const variants = ['default', 'primary', 'secondary', 'success', 'warning', 'danger', 'info'];
    
    variants.forEach((variant) => {
      const { container, unmount } = render(<Card variant={variant}>Content</Card>);
      const card = container.firstChild;
      expect(card.className).toContain('rounded-lg');
      expect(card.className).toContain('border');
      unmount();
    });
  });

  it('forwards additional props to the div element', () => {
    const { container } = render(
      <Card data-testid="test-card" role="region">
        Content
      </Card>
    );
    const card = container.firstChild;
    expect(card).toHaveAttribute('data-testid', 'test-card');
    expect(card).toHaveAttribute('role', 'region');
  });
});
