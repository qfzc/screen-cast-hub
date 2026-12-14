// Returning users can still open their dashboard directly from the root bookmark.
if (location.pathname === '/' && localStorage.getItem('screen_cast_token')) {
  location.replace('/dashboard')
}
