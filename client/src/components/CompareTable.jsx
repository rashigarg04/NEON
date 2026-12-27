const ROWS = [
  ['Price', (p) => p.formattedPrice || 'Quote on request'],
  ['Minimum order', (p) => p.moq],
  ['Origin country', (p) => p.countryOfOrigin],
  ['Supplier', (p) => p.supplierName],
  ['Supplier country', (p) => p.supplierCountry],
  ['Verification', (p) => p.supplierVerificationStatus],
  ['Availability', (p) => p.availabilityStatus?.replaceAll('_', ' ')],
];

export default function CompareTable({ products, onRemove }) {
  const labels = [...new Set(products.flatMap((p) => p.technicalSpecifications.map((s) => s.label)))];
  const rows = [
    ...ROWS,
    ...labels.map((label) => [label, (p) => p.technicalSpecifications.find((s) => s.label === label)?.value]),
  ];
  const cell = 'border-b border-neon-border p-3 text-left align-top';
  const first = `${cell} sticky left-0 w-32 bg-white font-semibold text-neon-slate`;

  return (
    <div className="mt-3 overflow-x-auto rounded-xl border border-neon-border bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className={first}>Product</th>
            {products.map((p) => (
              <th key={p.id} scope="col" className={`${cell} min-w-44`}>
                {p.productName}
                <button type="button" onClick={() => onRemove(p.id)} className="mt-1 block cursor-pointer text-xs text-red-700 underline">
                  Remove
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value], index) => (
            <tr key={`${label}-${index}`}>
              <th scope="row" className={first}>{label}</th>
              {products.map((p) => (
                <td key={p.id} className={cell}>{value(p) || 'Not provided'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}