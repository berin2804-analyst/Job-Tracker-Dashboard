export default function Section({ title, children }) {
  return (
    <section>
      <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3 px-1">
        {title}
      </h3>
      {children}
    </section>
  );
}
