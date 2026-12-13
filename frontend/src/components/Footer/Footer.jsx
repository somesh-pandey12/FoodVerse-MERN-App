const Footer = () => (
  <footer className="mt-16 border-t border-gray-100 bg-white">
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-8 text-sm text-gray-500 sm:flex-row">
      <p className="text-lg font-extrabold italic text-brand">foodverse</p>
      <p>© {new Date().getFullYear()} FoodVerse. Made with ❤️ for food lovers.</p>
    </div>
  </footer>
);

export default Footer;
