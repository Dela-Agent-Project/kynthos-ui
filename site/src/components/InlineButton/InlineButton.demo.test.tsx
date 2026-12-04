import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { demos } from './InlineButton.demo';

function getDemo(id: string) {
  const demo = demos.find((entry) => entry.id === id);
  if (demo == null) throw new Error(`Missing demo: ${id}`);
  return demo.render;
}

describe('InlineButton demo text flow', () => {
  it('文本节点与按钮之间有空格，innerText 不会粘连', () => {
    const Inherit = getDemo('inherit');
    const { container } = render(<Inherit />);
    const text = container.textContent ?? '';
    expect(text).toContain('Small hint text: View sync log');
    expect(text).toContain('terms, go back and nothing');
    expect(text).toContain('Emphasized paragraph: Open the course outline');
  });

  it('禁用与条款示例同样保留词间空格', () => {
    const Disabled = getDemo('disabled');
    const { container, unmount } = render(<Disabled />);
    expect(container.textContent).toContain('unavailable; Retry resumes automatically');
    unmount();

    const Agreement = getDemo('agreement');
    const { container: agreement } = render(<Agreement />);
    expect(agreement.textContent).toContain('the Terms of Service and Privacy Notice.');
  });
});
