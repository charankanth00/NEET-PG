type Props = { dark: boolean; toggleTheme: () => void; openMenu: () => void; };
export function SiteHeader({ dark, toggleTheme, openMenu }: Props) {
  return <header className="site-header"><div className="brand"><span className="brand-icon" aria-hidden="true">✚</span><span>PG Notebook</span><span className="preview-pill">Phase 3</span></div>
    <div className="header-actions"><span className="header-subtitle">Anatomy first · Free to study</span>
    <button type="button" className="header-button" onClick={toggleTheme}>{dark ? '☀ Light' : '☾ Dark'}</button>
    <button type="button" className="header-button mobile-only" onClick={openMenu}>☰ Menu</button></div></header>;
}
