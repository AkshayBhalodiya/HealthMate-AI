import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Button } from './button';

describe('Button', () => {
  it('renders label and handles click events', () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Upload Report</Button>);

    const btn = screen.getByRole('button', { name: 'Upload Report' });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
