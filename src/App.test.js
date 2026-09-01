import { render, screen } from '@testing-library/react';
import App from './App';

test('renders login screen', () => {
  render(<App />);
  expect(screen.getByText(/SNMP Monitor/i)).toBeInTheDocument();
  expect(screen.getByText(/Sisteme Giriş Yap/i)).toBeInTheDocument();
});
