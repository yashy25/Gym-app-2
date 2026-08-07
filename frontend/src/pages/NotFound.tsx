import { Link } from "react-router-dom";
import { Button } from "../components/ui";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-ink-50 text-center px-4">
      <p className="text-6xl font-extrabold text-ink-200">404</p>
      <p className="text-ink-500 mt-2 mb-6">This page doesn't exist.</p>
      <Link to="/">
        <Button>Back home</Button>
      </Link>
    </div>
  );
}
