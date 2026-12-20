import type { CSSProperties } from 'react';
import type { BrandGroup } from '../../types';

export interface ClientsProps {
  title: string;
  body: string;
  groups: BrandGroup[];
}

/** The employers and brands behind the experience, in labelled groups. */
const Clients = ({ title, body, groups }: ClientsProps) => (
  <section className="section section--ruled" aria-labelledby="clients-heading">
    <div className="wrap">
      <h2
        id="clients-heading"
        className="reveal"
        style={{ fontSize: 'clamp(1.3rem, 2.2vw, 1.6rem)' }}
      >
        {title}
      </h2>
      <p className="lede reveal">{body}</p>
      <div className="brands" data-testid="brand-list">
        {groups.map((group) => (
          <div className="brands__group" key={group.id}>
            <p id={`brands-${group.id}`} className="brands__label">
              {group.label}
            </p>
            <ul
              className="brands__list reveal-list"
              aria-labelledby={`brands-${group.id}`}
              data-testid={`brands-${group.id}`}
            >
              {group.names.map((name, index) => (
                <li key={name} style={{ '--i': index } as CSSProperties}>
                  {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default Clients;
