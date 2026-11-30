import type { ProductLink } from '../types';
import { retroLedgerPage as page } from '../data/content';

const Links = ({ links }: { links: ProductLink[] }) => (
  <div className="built__links">
    {links.map((link) => (
      <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
        {link.label}
      </a>
    ))}
  </div>
);

/** The page about Retro Ledger, which the extension's store listings link to. */
const RetroLedger = () => (
  <div className="wrap plain-page product-page">
    <h1>{page.title}</h1>
    <p className="product-page__lead">{page.lead}</p>
    {page.sections.map((section) => {
      const List = section.ordered ? 'ol' : 'ul';
      return (
        <section
          key={section.id}
          id={section.id}
          className="product-page__section"
          aria-labelledby={`${section.id}-heading`}
        >
          <h2 id={`${section.id}-heading`}>{section.title}</h2>
          {section.body && <p>{section.body}</p>}
          {section.items && (
            <List className="product-page__list" data-testid={`${section.id}-list`}>
              {section.items.map((item) => (
                <li key={item.id}>
                  <p>{item.text}</p>
                  {item.links && <Links links={item.links} />}
                </li>
              ))}
            </List>
          )}
          {section.links && <Links links={section.links} />}
        </section>
      );
    })}
  </div>
);

export default RetroLedger;
