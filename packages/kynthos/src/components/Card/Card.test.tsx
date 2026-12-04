import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Card } from './Card';

describe('Card', () => {
  it('默认渲染 outline，并带稳定类名与 data 反射', () => {
    render(
      <Card data-testid="card">
        <p>内容</p>
      </Card>,
    );
    const card = screen.getByTestId('card');

    expect(card.tagName).toBe('DIV');
    expect(card).toHaveClass('kynthos-card', 'k:rounded-card', 'k:border', 'k:border-line', 'k:overflow-hidden');
    expect(card).toHaveAttribute('data-slot', 'card');
    expect(card).toHaveAttribute('data-variant', 'outline');
    expect(card).toHaveAttribute('data-elevation', 'none');
    expect(card).not.toHaveAttribute('data-interactive');
    expect(card).not.toHaveAttribute('data-selected');
    expect(screen.getByText('内容')).toBeInTheDocument();
  });

  it('surface 带面底与内边距；inset 用凹陷底', () => {
    const { rerender } = render(
      <Card variant="surface" data-testid="card">
        内容
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveAttribute('data-variant', 'surface');
    expect(screen.getByTestId('card')).toHaveClass('k:bg-surface', 'k:border-line', 'k:p-4');

    rerender(
      <Card variant="inset" data-testid="card">
        内容
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveAttribute('data-variant', 'inset');
    expect(screen.getByTestId('card')).toHaveClass('k:bg-inset', 'k:px-4', 'k:py-3');
  });

  it('显式 padding 覆盖形态默认值，不叠加两套内边距', () => {
    const { rerender } = render(
      <Card data-testid="card" padding={6} variant="surface">
        内容
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveClass('k:p-6');
    expect(screen.getByTestId('card')).not.toHaveClass('k:p-4');

    rerender(
      <Card data-testid="card" padding={6} variant="inset">
        内容
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveClass('k:p-6');
    expect(screen.getByTestId('card')).not.toHaveClass('k:px-4');
    expect(screen.getByTestId('card')).not.toHaveClass('k:py-3');
  });

  it('尺寸数字按像素、字符串原样写进 style，调用方 style 可覆盖', () => {
    render(
      <Card
        data-testid="card"
        height={160}
        maxWidth="40rem"
        minHeight="8rem"
        style={{ width: '12rem' }}
        width={320}
      >
        内容
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveStyle({
      height: '160px',
      maxWidth: '640px',
      minHeight: '128px',
      width: '192px',
    });
  });

  it('elevation 映射到阴影 token 并写 data-elevation', () => {
    const { rerender } = render(
      <Card data-testid="card" elevation="low">
        内容
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveClass('k:shadow-btn');

    rerender(
      <Card data-testid="card" elevation="med">
        内容
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveClass('k:shadow-card');

    rerender(
      <Card data-testid="card" elevation="high">
        内容
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveClass('k:shadow-raised');
    expect(screen.getByTestId('card')).toHaveAttribute('data-elevation', 'high');
  });

  it('href 渲染透明链接覆盖层，内容层不拦截指针；选中写 aria-current', () => {
    render(
      <Card href="/models/ada" isInteractive isSelected label="Open the Ada model">
        <h3>Ada</h3>
      </Card>,
    );
    const link = screen.getByRole('link', { name: 'Open the Ada model' });
    expect(link).toHaveAttribute('href', '/models/ada');
    expect(link).toHaveAttribute('aria-current', 'true');
    expect(link).toHaveAttribute('data-slot', 'card-interactive');
    expect(link).toHaveClass('k:absolute', 'k:inset-0');

    const content = screen.getByText('Ada').closest('[data-slot="card-content"]');
    expect(content).toHaveClass('k:pointer-events-none', 'k:relative', 'k:z-10');
  });

  it('onClick 渲染按钮覆盖层，选中写 aria-pressed，点击报告一次', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Card isInteractive isSelected label="Select the Ada model" onClick={onClick}>
        Ada
      </Card>,
    );
    const button = screen.getByRole('button', { name: 'Select the Ada model' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('_blank 自动补 noopener noreferrer', () => {
    render(
      <Card href="https://example.test" label="External" target="_blank">
        External
      </Card>,
    );
    expect(screen.getByRole('link', { name: 'External' })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
  });

  it('isDisabled 的链接失去 href、保留 link 角色与 Tab 停靠，并阻止回调', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Card href="/private" isDisabled label="Private model" onClick={onClick}>
        Private
      </Card>,
    );
    const link = screen.getByRole('link', { name: 'Private model' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '0');
    await user.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('asChild 渲染为 article，类名与 data-* 合并进子元素', () => {
    render(
      <Card asChild>
        <article data-testid="card">
          <h3>标题</h3>
        </article>
      </Card>,
    );
    const card = screen.getByTestId('card');

    expect(card.tagName).toBe('ARTICLE');
    expect(card).toHaveClass('kynthos-card', 'k:rounded-card');
    expect(card).toHaveAttribute('data-slot', 'card');
    expect(card).toHaveAttribute('data-variant', 'outline');
    expect(screen.getByRole('heading', { name: '标题' })).toBeInTheDocument();
  });

  it('asChild 渲染链接时保留可访问名、Tab 焦点与点击', async () => {
    const onClick = vi.fn();
    render(
      <Card asChild variant="surface">
        <a href="#docs" onClick={onClick}>
          查看文档
        </a>
      </Card>,
    );
    const link = screen.getByRole('link', { name: '查看文档' });

    expect(link).toHaveClass('kynthos-card', 'k:bg-surface');

    await userEvent.tab();
    expect(link).toHaveFocus();

    await userEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-slot="card-interactive"]')).toBeNull();
  });

  it('asChild + isDisabled 阻断链接导航与子元素点击，并移出 Tab 序', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Card asChild href="#private" isDisabled label="Private model">
        <a href="#private" onClick={onClick}>
          Private
        </a>
      </Card>,
    );
    const link = screen.getByText('Private').closest('a') as HTMLElement;
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '-1');
    expect(link).toHaveAttribute('inert');
    expect(link).not.toHaveAttribute('disabled');

    await user.tab();
    expect(link).not.toHaveFocus();

    // jsdom 不实现 inert，捕获阶段拦截必须独立成立。
    link.focus();
    await user.click(link);
    expect(onClick).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('className 合并，其余 div 属性透传', () => {
    render(
      <Card id="plan" aria-label="本周计划" className="k:max-w-sm" data-testid="card">
        内容
      </Card>,
    );
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('kynthos-card', 'k:max-w-sm');
    expect(card).toHaveAttribute('id', 'plan');
    expect(card).toHaveAttribute('aria-label', '本周计划');
  });

  it('isSelected 在根上画 accent 环，交互样式开启 transition', () => {
    render(
      <Card data-testid="card" isInteractive isSelected>
        内容
      </Card>,
    );
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('k:ring-2', 'k:ring-accent', 'k:transition-shadow');
    expect(card).toHaveAttribute('data-selected', 'true');
    expect(card).toHaveAttribute('data-interactive', 'true');
  });
});
