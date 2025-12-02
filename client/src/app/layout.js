import { Inter, Lexend } from 'next/font/google';
import { AuthProvider } from '@/contexts/AuthContext';
import Layout from '@/components/Layout/Layout';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const lexend = Lexend({ subsets: ['latin'], variable: '--font-lexend' });

export const metadata = {
  title: 'TaskEarn - Earn Money by Completing Tasks',
  description: 'Complete simple tasks like app installs, signups, and surveys to earn real money. Join thousands of users already earning with TaskEarn.',
  keywords: 'earn money, micro tasks, online earning, task completion, surveys, app installs',
  openGraph: {
    title: 'TaskEarn - Earn Money by Completing Tasks',
    description: 'Complete simple tasks to earn real money. Join thousands of users already earning with TaskEarn.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${lexend.variable}`}>
      <body>
        <AuthProvider>
          <Layout>
            {children}
          </Layout>
        </AuthProvider>
      </body>
    </html>
  );
}