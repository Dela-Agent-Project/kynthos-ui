import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Step, Stepper } from './Stepper';

describe('Stepper', () => {
  it('渲染为带可访问名的有序列表，并标记当前步', () => {
    render(
      <Stepper activeStep={1} label="Checkout steps">
        <Step label="Cart" step={0} />
        <Step label="Shipping" step={1} />
        <Step label="Payment" step={2} />
      </Stepper>,
    );

    const list = screen.getByRole('list', { name: 'Checkout steps' });
    expect(list.tagName).toBe('OL');
    expect(list).toHaveClass('kynthos-stepper');

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveAttribute('data-progress', 'completed');
    expect(items[1]).toHaveAttribute('data-progress', 'active');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[2]).toHaveAttribute('data-progress', 'upcoming');
    expect(items[2]).not.toHaveAttribute('aria-current');
  });

  it('active 之前显示勾，active 与 upcoming 显示序号', () => {
    render(
      <Stepper activeStep={1}>
        <Step label="Cart" step={0} />
        <Step label="Shipping" step={1} />
        <Step label="Payment" step={2} />
      </Stepper>,
    );

    const indicators = document.querySelectorAll('.kynthos-step-indicator');
    expect(indicators[0]?.querySelector('svg')).not.toBeNull();
    expect(indicators[1]?.textContent).toBe('2');
    expect(indicators[2]?.textContent).toBe('3');
  });

  it('indicator="number" 恒显示序号，indicator="none" 不渲染指示器', () => {
    render(
      <Stepper activeStep={2}>
        <Step indicator="number" label="A" step={0} />
        <Step indicator="none" label="B" step={1} />
      </Stepper>,
    );

    const indicators = document.querySelectorAll('.kynthos-step-indicator');
    expect(indicators).toHaveLength(1);
    expect(indicators[0]?.textContent).toBe('1');
  });

  it('提供 onStepClick 时每一步是可访问名完整的按钮，点击报告索引', async () => {
    const user = userEvent.setup();
    const onStepClick = vi.fn();
    render(
      <Stepper activeStep={0} onStepClick={onStepClick}>
        <Step description="Review items" label="Cart" step={0} />
        <Step label="Payment" step={1} />
      </Stepper>,
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toHaveTextContent('Cart');
    expect(buttons[0]).toHaveTextContent('Review items');

    await user.click(buttons[1] as HTMLElement);
    expect(onStepClick).toHaveBeenCalledWith(1);
  });

  it('禁用步骤保留焦点与 aria-disabled，但不触发回调', async () => {
    const user = userEvent.setup();
    const onStepClick = vi.fn();
    render(
      <Stepper activeStep={0} onStepClick={onStepClick}>
        <Step isDisabled label="Locked" step={0} />
        <Step label="Open" step={1} />
      </Stepper>,
    );

    const disabled = screen.getByRole('button', { name: 'Locked' });
    expect(disabled).toHaveAttribute('aria-disabled', 'true');
    expect(disabled).toHaveAttribute('data-disabled', 'true');

    await user.tab();
    expect(disabled).toHaveFocus();

    await user.click(disabled);
    expect(onStepClick).not.toHaveBeenCalled();
  });

  it('纵向方向反射 data-orientation 并渲染行间连线', () => {
    render(
      <Stepper activeStep={1} orientation="vertical">
        <Step label="One" step={0} />
        <Step label="Two" step={1} />
        <Step label="Three" step={2} />
      </Stepper>,
    );

    const list = screen.getByRole('list');
    expect(list).toHaveAttribute('data-orientation', 'vertical');
    const connectors = document.querySelectorAll('.kynthos-step-connector');
    expect(connectors).toHaveLength(2);
    // 连线从指示器下缘开始，向下越过步骤间距，不能是 top-full/bottom-0 的零高度线。
    expect(connectors[0]).toHaveStyle({ top: '30px', bottom: '-8px', left: '18px' });
    expect(connectors[0]).not.toHaveClass('k:top-full');
    expect(connectors[0]).not.toHaveClass('k:bottom-0');
  });

  it('纵向连线按 density 调整起点与穿越间距', () => {
    render(
      <Stepper activeStep={0} density="compact" orientation="vertical">
        <Step label="One" step={0} />
        <Step label="Two" step={1} />
      </Stepper>,
    );
    expect(document.querySelector('.kynthos-step-connector')).toHaveStyle({
      top: '24px',
      bottom: '-4px',
      left: '14px',
    });
  });

  it('横向方向在非末步之间渲染连接线；status 反射为 data-status', () => {
    render(
      <Stepper activeStep={0}>
        <Step label="One" status="error" step={0} />
        <Step label="Two" step={1} />
      </Stepper>,
    );

    expect(screen.getAllByRole('listitem')[0]).toHaveAttribute('data-status', 'error');
    expect(document.querySelectorAll('.kynthos-step-connector')).toHaveLength(1);
  });

  it('横向标签在窄轨道里截断而不是压到相邻步骤', () => {
    render(
      <Stepper activeStep={1}>
        <Step label="Cart" step={0} />
        <Step label="Shipping" step={1} />
        <Step label="Payment" step={2} />
      </Stepper>,
    );
    expect(screen.getByText('Shipping')).toHaveClass('k:truncate');
    expect(screen.getByText('Payment')).toHaveClass('k:truncate');
  });

  it('isOptional 与 endContent 出现在标签行，description 渲染为段落', () => {
    render(
      <Stepper activeStep={0}>
        <Step
          description="Extra detail"
          endContent={<span>2 min</span>}
          isOptional
          label="Extras"
          step={0}
        />
      </Stepper>,
    );

    expect(screen.getByText('Optional')).toBeInTheDocument();
    expect(screen.getByText('2 min')).toBeInTheDocument();
    expect(screen.getByText('Extra detail').tagName).toBe('P');
  });

  it('density 反射到根与单步覆盖', () => {
    render(
      <Stepper activeStep={0} density="compact">
        <Step density="spacious" label="One" step={0} />
      </Stepper>,
    );

    expect(screen.getByRole('list')).toHaveAttribute('data-density', 'compact');
    const indicator = document.querySelector('.kynthos-step-indicator');
    expect(indicator).toHaveClass('k:size-8');
  });
});
