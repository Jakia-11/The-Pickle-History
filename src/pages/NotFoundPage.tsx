import { Link } from 'react-router-dom';
import { Button } from '../components/Button.tsx';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="text-xs font-semibold text-[#B23B15]">404 · Shelf Empty</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-[#301102]">
        We Could Not Find That Jar
      </h1>
      <p className="mt-3 text-sm text-[#51443E]">
        The page you are looking for may have moved. Head back to our rooftop cellar to browse all 14 artisanal pickles.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/">
          <Button>Return Home</Button>
        </Link>
        <Link to="/shop">
          <Button variant="secondary">Browse Cellar</Button>
        </Link>
      </div>
    </div>
  );
}
