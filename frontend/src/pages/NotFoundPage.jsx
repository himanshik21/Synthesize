import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="py-24 text-center">
      <p className="text-6xl font-extrabold tracking-tighter">404</p>
      <p className="mt-3 text-zinc-500">That page doesn't exist.</p>
      <Link to="/"><Button variant="primary" size="lg" className="mt-6">Back home</Button></Link>
    </div>
  );
}
