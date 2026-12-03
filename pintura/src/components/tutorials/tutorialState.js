export function screenTutorial(view, hasPets) {
  if (view === 'home') return hasPets ? 'home' : 'welcome';
  if (['calendar', 'map'].includes(view) && !hasPets) return null;
  return ['calendar', 'map', 'profile', 'logros'].includes(view) ? view : null;
}

export function windowTutorial(name, section = 'main') {
  if (name === 'settings') return ['theme', 'language', 'security', 'privacy', 'help'].includes(section) ? section : section === 'main' ? 'settings' : null;
  if (name === 'backup') return section === 'import' ? 'backup-import' : 'backup-export';
  if (name === 'nutrition') return section === 'compra' ? 'nutrition-buy' : 'nutrition';
  return name;
}
