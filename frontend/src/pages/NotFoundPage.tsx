import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-center">
      <p className="text-6xl font-black text-brand-600">404</p>
      <p className="text-neutral-500">This page doesn't exist.</p>
      <Link to="/" className="btn-primary">
        Back home
      </Link>
    </div>
  );
}
