import Header from './Header';

export default function Layout({ children }) {
  return (
    <>
      <Header />
      <main className="container page">{children}</main>
      <footer className="site-footer">
        <div className="container">© {new Date().getUTCFullYear()} OnDemand · Demo project</div>
      </footer>
    </>
  );
}
