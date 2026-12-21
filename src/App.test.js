import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

test('shows the voucher form and validates missing input', () => {
  render(<App />);
  expect(screen.getByText('Chưa có kết quả')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra voucher' }));
  expect(screen.getByRole('alert')).toHaveTextContent('cookie SPC_ST');
});

const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });

test.each([
  [[], 'Không có tài khoản phù hợp'],
  [[{ invalid_message_code: 5 }], 'Không có tài khoản phù hợp'],
  [[{ invalid_message_code: 0 }, { status: 'auth_failed' }], '1 tài khoản có voucher'],
])('renders the result for %j', async (results, message) => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ results }) });
  render(<App />);
  fireEvent.change(screen.getByLabelText('Cookie SPC_ST'), { target: { value: 'demo' } });
  fireEvent.change(screen.getByLabelText('Mã giảm giá'), { target: { value: 'TEST' } });
  fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra voucher' }));
  expect(await screen.findByText(message)).toBeInTheDocument();
  if (results.length === 2) expect(screen.getByText('1 kết quả lỗi')).toBeInTheDocument();
});
