import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';

export default function ContactAdminBanner({ title }) {
  return (
    <section className="panel mb-8 p-6 sm:p-10">
      <p className="mb-3 text-sm font-medium mut">{title}</p>
      <div className="mt-6 flex flex-col items-center py-12 text-center">
        <span className="chip chip-b mb-4 h-12 w-12 rounded-xl"><ShieldAlert size={22} /></span>
        <h1 className="text-2xl font-semibold hi sm:text-3xl">Contact admin</h1>
        <p className="mt-2 max-w-sm text-sm mut">{title} is not available here. Please contact the admin.</p>
        <Link href="/contact" className="btn btn-pri mt-6 px-6 py-3">Contact admin</Link>
      </div>
    </section>
  );
}
