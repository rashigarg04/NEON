function Footer() {
  return (
    <footer className="border-t border-neon-border bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-neon-slate sm:flex-row">
        <p>&copy; {new Date().getFullYear()} NEON International B2B Marketplace.</p>
        <p>Export &amp; Import Trade Infrastructure — Initial Setup</p>
      </div>
    </footer>
  );
}

export default Footer;
