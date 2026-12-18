interface HeaderProps {
  onDownloadClick: () => void;
}

export function Header({ onDownloadClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/[0.08] bg-[#050505]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-10">
        <a
          href="#panorama"
          className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
        >
          Karst Dusk
        </a>

        <nav aria-label="Hauptnavigation" className="hidden md:flex items-center gap-7 text-sm text-zinc-400">
          <a
            href="#panorama"
            className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
          >
            Panorama
          </a>
          <a
            href="#vergleich"
            className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
          >
            Vergleich
          </a>
          <a
            href="#galerie"
            className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
          >
            Galerie
          </a>
          <a
            href="#export"
            className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
          >
            Export
          </a>
        </nav>

        <button
          type="button"
          onClick={onDownloadClick}
          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-blue-500 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
        >
          4K Download
        </button>
      </div>
    </header>
  );
}
