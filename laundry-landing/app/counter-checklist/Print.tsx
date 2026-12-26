"use client";
export default function Print() {
  return (
    <button
      className="mt-6 rounded-lg bg-violet-deep text-white px-6 py-3 font-bold cursor-pointer print:hidden"
      onClick={() => window.print()}
    >
      Print or save PDF
    </button>
  );
}
