import { Link } from 'react-router-dom';
import type { StoreConfig } from '../api/schemas';

export function Footer({ config }: { config?: StoreConfig }) {
  const socialEntries = Object.entries(config?.social ?? {}).filter(
    (entry): entry is [string, string] => Boolean(entry[1]),
  );

  return (
    <footer className="mt-16 border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)]">
      <div className="mx-auto grid max-w-[var(--container-max)] gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h2 className="text-base font-bold text-[var(--color-text)]">
            {config?.name ?? 'Merqo Storefront'}
          </h2>
          {config?.contact && (
            <div className="mt-3 space-y-1.5 text-sm text-[var(--color-text-muted)]">
              <p>{config.contact.address}</p>
              <p>
                Phone:{' '}
                <a href={`tel:${config.contact.phone}`} className="underline">
                  {config.contact.phone}
                </a>
              </p>
              <p>
                Email:{' '}
                <a href={`mailto:${config.contact.email}`} className="underline">
                  {config.contact.email}
                </a>
              </p>
            </div>
          )}
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[var(--color-text)]">Shop</h3>
          <ul className="mt-3 space-y-2 text-sm text-[var(--color-text-muted)]">
            {(config?.navigation ?? [])
              .filter((n) => n.type === 'COLLECTION')
              .map((nav) => (
                <li key={nav.target}>
                  <Link to={`/collections/${nav.target}`} className="hover:text-[var(--color-text)]">
                    {nav.label}
                  </Link>
                </li>
              ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[var(--color-text)]">Customer Care</h3>
          <ul className="mt-3 space-y-2 text-sm text-[var(--color-text-muted)]">
            <li>
              <Link to="/track" className="hover:text-[var(--color-text)]">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link to="/policies/shipping" className="hover:text-[var(--color-text)]">
                Shipping Policy
              </Link>
            </li>
            <li>
              <Link to="/policies/returns" className="hover:text-[var(--color-text)]">
                Returns & Exchanges
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-[var(--color-text)]">
                Shopping Cart
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[var(--color-text)]">Follow Us</h3>
          {socialEntries.length > 0 ? (
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-text-muted)]">
              {socialEntries.map(([network, url]) => (
                <li key={network}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="capitalize hover:text-[var(--color-text)]"
                  >
                    {network}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-[var(--color-text-subtle)]">Social links coming soon.</p>
          )}
        </div>
      </div>

      <div className="border-t border-[var(--color-border)] px-4 py-4 text-center text-xs text-[var(--color-text-subtle)]">
        © {new Date().getFullYear()} {config?.name ?? 'Merqo Storefront'}. Powered by Merqo Storefront API.
      </div>
    </footer>
  );
}
