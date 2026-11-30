type Props = { dark: boolean; toggleTheme: () => void };
export function SettingsPage({ dark, toggleTheme }: Props) {
  return <main id="main" className="main-content"><div className="eyebrow">DISPLAY SETTINGS</div><h1>Preferences</h1><p className="lead">Theme, bookmarks, reading positions and your flashcard wishlist are stored in this browser.</p><div className="notice"><strong>Privacy:</strong> no account or cloud sync is connected. When you generate practice, the subject, topic and generation settings are sent to Google Gemini.</div><button className="secondary-action" onClick={toggleTheme}>Use {dark ? 'light' : 'dark'} theme</button><p className="lead">Additional reading preferences and accessibility settings are planned for later phases.</p></main>;
}
