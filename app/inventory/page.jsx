import { Package } from 'lucide-react';

export const metadata = { title: 'Inventory — Alpha Trade' };

export default function InventoryPage() {
  return (
    <section className="panel mb-8 p-6 sm:p-10">
      <p className="mb-3 text-sm font-medium mut">Inventory</p>
      <h1 className="text-3xl font-semibold hi sm:text-4xl">Inventory</h1>
      <div className="mt-10 flex flex-col items-center py-12 text-center">
        <span className="chip chip-b mb-4 h-12 w-12 rounded-xl"><Package size={22} /></span>
        <p className="text-base font-semibold hi">No items listed</p>
        <p className="mt-1 max-w-sm text-sm mut">There is nothing in the inventory right now.</p>
      </div>
    </section>
  );
}
