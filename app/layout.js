
import './globals.css';
import { CareerProvider } from './context/CareerContext';

export const metadata = {
  title: 'AI Career Copilot',
  description: 'Your AI-powered career assistant',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CareerProvider>
          {children}
        </CareerProvider>
      </body>
    </html>
  );
}
