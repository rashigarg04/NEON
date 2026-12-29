import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  ClipboardCheck,
  FileCheck2,
  Globe2,
  Handshake,
  HelpCircle,
  Landmark,
  ShieldCheck,
  Ship,
  UserPlus,
} from 'lucide-react';

const INCOTERMS = [
  { code: 'EXW', name: 'Ex Works', summary: 'Seller makes goods available at their premises; buyer bears export, main carriage, and import costs.' },
  { code: 'FCA', name: 'Free Carrier', summary: 'Seller delivers cleared export goods to a carrier nominated by the buyer.' },
  { code: 'FAS', name: 'Free Alongside Ship', summary: 'Seller delivers cleared export goods alongside the vessel at the named port of shipment.' },
  { code: 'FOB', name: 'Free On Board', summary: 'Seller loads goods onto the vessel nominated by the buyer; risk transfers once on board.' },
  { code: 'CFR', name: 'Cost and Freight', summary: 'Seller pays freight to the destination port; risk transfers when goods are loaded on board.' },
  { code: 'CIF', name: 'Cost, Insurance & Freight', summary: 'Seller pays freight and minimum marine insurance to the destination port.' },
  { code: 'CPT', name: 'Carriage Paid To', summary: 'Seller pays carriage to the named destination; risk transfers upon handover to the first carrier.' },
  { code: 'CIP', name: 'Carriage & Insurance Paid', summary: 'Seller pays carriage and broad cargo insurance to the named destination.' },
  { code: 'DAP', name: 'Delivered at Place', summary: 'Seller delivers goods ready for unloading at the named destination; buyer handles import clearance.' },
  { code: 'DPU', name: 'Delivered at Place Unloaded', summary: 'Seller delivers and unloads goods at the named destination; buyer handles import clearance.' },
  { code: 'DDP', name: 'Delivered Duty Paid', summary: 'Seller bears maximum responsibility, including export/import clearance and applicable duties.' },
];

const TRADE_PROCESS_STEPS = [
  'Product Discovery',
  'Buyer Enquiry',
  'Supplier Coordination',
  'Quotation',
  'Order Confirmation',
  'Documentation',
  'Shipping Coordination',
  'Delivery',
];

const INDUSTRIES_SERVED = [
  'Industrial Machinery & Tools',
  'Electronics & Semiconductors',
  'Agriculture & Food Commodities',
  'Medical & Healthcare Equipment',
  'Automotive & Transportation',
  'Chemicals & Raw Materials',
  'Textiles & Apparel',
  'Construction & Renewable Energy',
];

const FAQS = [
  {
    q: 'How do I request a formal quotation (RFQ) for bulk quantities?',
    a: 'Open any product card and click Request Quote, or submit an enquiry via the Sourcing Enquiry form with your required quantity, unit, destination country, and Incoterms preference. Prices shown on listings are indicative until confirmed in a supplier quotation.',
  },
  {
    q: 'How does NEON verify suppliers?',
    a: 'Suppliers submit business registration and compliance documents through the Verification portal. Administrators review the uploaded evidence before updating a supplier status to verified. Unverified or pending suppliers are clearly labelled.',
  },
  {
    q: 'Which international trade documents and payment terms are supported?',
    a: 'Orders support Commercial Invoices, Proforma Invoices, Packing Lists, Purchase Orders, Certificates of Origin, and Shipping Documents. Payment arrangements such as Advance Payment, Letter of Credit (LC), or Documentary Collection are agreed between buyer and supplier in the quotation.',
  },
  {
    q: 'Are currency conversions on product listings binding?',
    a: 'No. Multi-currency values are displayed as estimates using cached reference rates alongside the original listing currency. Confirmed pricing is always defined in the formal quotation and order.',
  },
];

function TradeInfoAndTrustSections({ onOpenAuth, onOpenEnquiry, user }) {
  const [selectedIncoterm, setSelectedIncoterm] = useState(INCOTERMS[3]); // FOB default
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  return (
    <div className="space-y-10">
      {/* Sections 32–38: International Trade Terms, Incoterms, Payment, Customs & Quality Inspection */}
      <section
        id="trade-terms-compliance"
        className="scroll-mt-28 rounded-2xl border border-neon-border bg-white p-6 shadow-2xs sm:p-8"
      >
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neon-orange">
            <Ship className="h-3.5 w-3.5" />
            Export &amp; Import Trade Standards
          </span>
          <h2 className="mt-1.5 text-xl font-bold text-neon-navy sm:text-2xl">
            Incoterms, Customs Documentation &amp; Trade Terms
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-neon-slate sm:text-sm">
            Reference international delivery responsibilities (Incoterms 2020),
            standard trade documentation, payment arrangements, and quality
            inspection workflows before confirming an order.
          </p>
        </div>

        {/* Section 34: Interactive Incoterms */}
        <div className="mt-6 rounded-xl border border-neon-border bg-neon-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neon-navy">
              Incoterms 2020 Delivery Responsibilities
            </h3>
            <span className="text-[11px] text-neon-slate">
              Select a term to view buyer/seller obligations
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {INCOTERMS.map((term) => {
              const active = selectedIncoterm.code === term.code;
              return (
                <button
                  key={term.code}
                  type="button"
                  onClick={() => setSelectedIncoterm(term)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-neon-orange text-white'
                      : 'border border-neon-border bg-white text-neon-navy hover:border-neon-orange'
                  }`}
                >
                  {term.code}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-neon-navy">
            <strong>
              {selectedIncoterm.code} ({selectedIncoterm.name}):
            </strong>{' '}
            <span className="text-neon-slate">{selectedIncoterm.summary}</span>
          </p>
        </div>

        {/* Sections 35, 36, 37, 38 */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-xl border border-neon-border p-4">
            <div className="flex items-center gap-2 text-neon-navy">
              <FileCheck2 className="h-4 w-4 text-neon-orange" />
              <h3 className="text-sm font-bold">Customs &amp; Documentation</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-neon-slate">
              Supports HS code classification, Commercial Invoice, Packing List,
              Certificate of Origin, Bill of Lading / Air Waybill, and
              product-specific compliance uploads per order.
            </p>
          </article>

          <article className="rounded-xl border border-neon-border p-4">
            <div className="flex items-center gap-2 text-neon-navy">
              <Landmark className="h-4 w-4 text-neon-orange" />
              <h3 className="text-sm font-bold">Payment &amp; Trade Terms</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-neon-slate">
              Suppliers and buyers can agree on Advance Payment, Letter of
              Credit (LC), or Documentary Collection terms inside formal
              quotations where supported.
            </p>
          </article>

          <article className="rounded-xl border border-neon-border p-4 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 text-neon-navy">
              <ClipboardCheck className="h-4 w-4 text-neon-orange" />
              <h3 className="text-sm font-bold">Quality Inspection</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-neon-slate">
              Coordinate pre-shipment inspection, product testing, and
              destination-market compliance documentation directly through
              order trade records.
            </p>
          </article>
        </div>
      </section>

      {/* Sections 39–45: Trust & Corporate Credibility */}
      <section
        id="secure-trade-process"
        className="scroll-mt-28 rounded-2xl border border-neon-border bg-white p-6 shadow-2xs sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neon-orange">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secure Trade Process &amp; Industries
            </span>
            <h2 className="mt-1.5 text-xl font-bold text-neon-navy sm:text-2xl">
              End-to-End B2B Trade Workflow
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-xs font-semibold text-neon-orange-dark hover:underline"
          >
            Browse full catalogue <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Section 43: Secure Trade Process */}
        <ol className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {TRADE_PROCESS_STEPS.map((step, idx) => (
            <li
              key={step}
              className="flex items-center gap-2.5 rounded-xl border border-neon-border bg-neon-surface px-3.5 py-2.5"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neon-navy text-[11px] font-bold text-white">
                {idx + 1}
              </span>
              <span className="text-xs font-semibold text-neon-navy">
                {step}
              </span>
            </li>
          ))}
        </ol>

        {/* Section 45: Industries We Serve */}
        <div className="mt-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neon-slate">
            Industries We Serve
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {INDUSTRIES_SERVED.map((industry) => (
              <span
                key={industry}
                className="rounded-full border border-neon-border bg-white px-3 py-1 text-xs font-medium text-neon-navy"
              >
                {industry}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Sections 57–63: Business Conversion, Partnership & FAQ */}
      <section
        id="business-engagement"
        className="scroll-mt-28 grid gap-6 lg:grid-cols-12"
      >
        {/* Conversion & Trade Team CTAs (Sections 57–62) */}
        <div className="space-y-4 rounded-2xl border border-neon-border bg-white p-6 shadow-2xs lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neon-orange">
            <Handshake className="h-3.5 w-3.5" />
            Business Engagement
          </span>
          <h2 className="text-lg font-bold text-neon-navy">
            Trade &amp; Partner With NEON
          </h2>
          <p className="text-xs leading-relaxed text-neon-slate">
            Join as an international buyer, onboard as a verified manufacturer
            or exporter, or contact our trade team for sourcing assistance.
          </p>

          <div className="grid gap-2.5 pt-1 sm:grid-cols-2 lg:grid-cols-1">
            <button
              type="button"
              onClick={() =>
                user ? onOpenEnquiry('sourcing') : onOpenAuth('register')
              }
              className="flex cursor-pointer items-center justify-between rounded-xl bg-neon-orange px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-neon-orange-dark"
            >
              <span className="inline-flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                {user ? 'Request Sourcing Assistance' : 'Become a Buyer / Supplier'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              to="/dashboard"
              className="flex items-center justify-between rounded-xl border border-neon-border px-4 py-2.5 text-xs font-semibold text-neon-navy transition-colors hover:bg-neon-muted"
            >
              <span className="inline-flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-neon-orange" />
                Sell Your Products on NEON
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => onOpenEnquiry('general')}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-neon-border px-4 py-2.5 text-xs font-semibold text-neon-navy transition-colors hover:bg-neon-muted"
            >
              <span>Partner With NEON / Contact Trade Team</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Section 63: FAQ */}
        <div
          id="faq-section"
          className="rounded-2xl border border-neon-border bg-white p-6 shadow-2xs lg:col-span-7"
        >
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-neon-orange" />
            <h2 className="text-lg font-bold text-neon-navy">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="mt-4 divide-y divide-neon-border">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q} className="py-3">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 text-left text-xs font-bold text-neon-navy sm:text-sm"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-neon-slate transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs leading-relaxed text-neon-slate">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

export default TradeInfoAndTrustSections;
