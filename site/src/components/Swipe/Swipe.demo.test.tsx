import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { demos } from './Swipe.demo';

function getDemo(id: string) {
  const demo = demos.find((entry) => entry.id === id);
  if (demo == null) throw new Error(`Missing demo: ${id}`);
  return demo.render;
}

describe('Swipe demo keyboard route', () => {
  it('收起状态没有可聚焦的侧滑按钮，但每行都有可到达的 More menu', () => {
    const Inbox = getDemo('inbox');
    render(<Inbox />);

    // 收起时动作层 inert + aria-hidden，读屏与 Tab 都不会看到 Archive。
    expect(screen.queryByRole('button', { name: 'Archive' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Actions for Registrar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Actions for CS 210' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Actions for Library' })).toBeInTheDocument();
  });

  it('菜单提供与侧滑相同的 Read / Archive / Delete 动作，并且真的执行', async () => {
    const user = userEvent.setup();
    const Inbox = getDemo('inbox');
    render(<Inbox />);

    await user.click(screen.getByRole('button', { name: 'Actions for Registrar' }));
    const menu = await screen.findByRole('menu');
    expect(within(menu).getByRole('menuitem', { name: 'Mark as read' })).toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: 'Archive' })).toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: 'Delete' })).toBeInTheDocument();

    await user.click(within(menu).getByRole('menuitem', { name: 'Archive' }));

    expect(screen.queryByText('Registrar')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Archived one message.');
  });
});
