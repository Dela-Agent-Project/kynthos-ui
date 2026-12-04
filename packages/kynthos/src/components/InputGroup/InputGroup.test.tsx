import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Input } from '../Input/Input';
import { InputGroup, InputGroupText } from './InputGroup';

describe('InputGroup', () => {
  it('渲染标签、说明与 role=group 的行', () => {
    render(
      <InputGroup label="Website" description="Include the protocol.">
        <Input aria-label="Website URL" defaultValue="example.com" />
      </InputGroup>,
    );
    const group = screen.getByRole('group', { name: 'Website' });
    expect(group).toBeInTheDocument();
    expect(group).toHaveAccessibleDescription('Include the protocol.');
    expect(screen.getByRole('textbox', { name: 'Website URL' })).toHaveValue('example.com');
  });

  it('InputGroupText 在前缀位置渲染结束侧分隔线，后缀位置渲染起始侧分隔线', () => {
    const { container } = render(
      <InputGroup label="Price">
        <InputGroupText>$</InputGroupText>
        <Input aria-label="Price" />
        <InputGroupText>.00</InputGroupText>
      </InputGroup>,
    );
    const cells = container.querySelectorAll('[data-slot="input-group-text"]');
    expect(cells[0]).toHaveAttribute('data-divider', 'end');
    expect(cells[1]).toHaveAttribute('data-divider', 'start');
    expect(screen.getByText('$')).toBeInTheDocument();
    expect(screen.getByText('.00')).toBeInTheDocument();
  });

  it('原生 input 子元素在组禁用时被禁用，并暴露禁用原因', () => {
    render(
      <InputGroup label="Quota" isDisabled disabledMessage="Managed by an admin">
        <input aria-label="Quota" defaultValue="10" />
      </InputGroup>,
    );
    expect(screen.getByRole('textbox', { name: 'Quota' })).toBeDisabled();
    expect(screen.getByTitle('Managed by an admin')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Quota' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('自研控件不会被自动禁用，由调用方同步传 disabled（文档已注明）', () => {
    render(
      <InputGroup label="Quota" isDisabled>
        <Input aria-label="Quota" defaultValue="10" disabled />
      </InputGroup>,
    );
    expect(screen.getByRole('textbox', { name: 'Quota' })).toBeDisabled();
  });

  it('必填与可选标记互斥，必填带星号并通过描述文字传达 required', () => {
    render(
      <InputGroup label="Domain" isRequired>
        <Input aria-label="Domain" />
      </InputGroup>,
    );
    const group = screen.getByRole('group', { name: 'Domain' });
    // role=group 不支持 aria-required（axe aria-allowed-attr），改用描述。
    expect(group).not.toHaveAttribute('aria-required');
    expect(group).toHaveAccessibleDescription('Required');
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
  });

  it('错误状态把消息渲染为 alert 并给行标记 data-invalid', () => {
    const { container } = render(
      <InputGroup label="Amount" status={{ type: 'error', message: 'Enter an amount.' }}>
        <Input aria-label="Amount" />
      </InputGroup>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Enter an amount.');
    expect(container.querySelector('[data-slot="input-group-row"]')).toHaveAttribute(
      'data-invalid',
      'true',
    );
  });

  it('整组宽度按像素作用于字段容器', () => {
    const { container } = render(
      <InputGroup label="Wide" width={320}>
        <Input aria-label="Wide" />
      </InputGroup>,
    );
    expect(container.firstElementChild).toHaveStyle({ width: '320px' });
  });

  it('可组合受控输入：输入值仍由调用方持有', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [text, setText] = useState('');
      return (
        <>
          <InputGroup label="Search">
            <InputGroupText>https://</InputGroupText>
            <Input
              aria-label="Search URL"
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </InputGroup>
          <p data-testid="value">{text}</p>
        </>
      );
    }
    render(<Controlled />);
    await user.type(screen.getByRole('textbox', { name: 'Search URL' }), 'a');
    expect(screen.getByTestId('value')).toHaveTextContent('a');
  });
});
