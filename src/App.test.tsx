import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from './App';

const count = () => screen.getByText(/^Showing \d+ tokens$/).textContent;

describe('App', () => {
  afterEach(cleanup);

  it('filters the demo tokens by search', () => {
    render(<App />);
    expect(count()).toBe('Showing 30 tokens');
    fireEvent.change(screen.getByLabelText('Search tokens'), { target: { value: 'spacing' } });
    expect(count()).toBe('Showing 5 tokens');
  });

  it('opens and closes the filter menu with its button', () => {
    render(<App />);
    const button = screen.getByRole('button', { name: /filters/i });
    fireEvent.mouseDown(button);
    fireEvent.click(button);
    expect(screen.getByText('Categories')).toBeInTheDocument();
    fireEvent.mouseDown(button);
    fireEvent.click(button);
    expect(screen.queryByText('Categories')).not.toBeInTheDocument();
  });

  it('selects a token with the keyboard', () => {
    render(<App />);
    const card = screen.getByTitle('Size/Spacing/XS').closest('[role="button"]') as HTMLElement;
    fireEvent.keyDown(card, { key: 'Enter' });
    expect(card).toHaveAttribute('aria-pressed', 'true');
  });
});
