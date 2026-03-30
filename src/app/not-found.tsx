import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center text-center">
        <p className="text-8xl font-black text-slate-100 mb-4">404</p>
        <h1 className="text-2xl font-bold text-slate-700 mb-2">Page not found</h1>
        <p className="text-slate-400 text-sm mb-6">
          The page you are looking for does not exist.
        </p>
        <Button asChild>
          <Link href="/login">Go to Login</Link>
        </Button>
      </div>
    </div>
  );
}
