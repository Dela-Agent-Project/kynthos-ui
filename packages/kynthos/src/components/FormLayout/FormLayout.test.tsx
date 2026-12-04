import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FormLayout } from './FormLayout';

describe('FormLayout', () => {
  it('stacks fields vertically by default', () => {
    const { container } = render(
      <FormLayout>
        <input aria-label="First" />
        <input aria-label="Second" />
      </FormLayout>,
    );
    const root = container.firstElementChild;
    expect(root).toHaveAttribute('data-slot', 'form-layout');
    expect(root).toHaveAttribute('data-direction', 'vertical');
    expect(root).toHaveClass('kynthos-form-layout', 'k:flex', 'k:flex-col', 'k:gap-4');
    expect(screen.getAllByRole('textbox')).toHaveLength(2);
  });

  it('uses an equal grid track per field in horizontal direction', () => {
    const { container } = render(
      <FormLayout direction="horizontal">
        <input aria-label="First" />
      </FormLayout>,
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass('k:grid', 'k:auto-cols-fr', 'k:grid-flow-col');
    expect(root).toHaveAttribute('data-direction', 'horizontal');
  });

  it('places labels beside fields in horizontal-labels and keeps the template', () => {
    const { container } = render(
      <FormLayout direction="horizontal-labels">
        <label>
          Name
          <input />
        </label>
      </FormLayout>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass('k:sm:grid');
    expect(root.style.gridTemplateColumns).toBe('auto 1fr');
  });

  it('merges caller classes and forwards div props', () => {
    const { container } = render(
      <FormLayout className="custom" id="form-grid" data-extra="yes">
        <input aria-label="First" />
      </FormLayout>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass('custom');
    expect(root).toHaveAttribute('id', 'form-grid');
    expect(root).toHaveAttribute('data-extra', 'yes');
  });
});
