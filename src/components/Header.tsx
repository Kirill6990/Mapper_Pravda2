import React from 'react';
import { Newspaper } from 'lucide-react';

export const Header: React.FC = () => (
  <header id="top" className="masthead">
    <div className="masthead-inner masthead-main">
      <a className="brand-block" href="#top" aria-label="Мапперская Правда — на главную">
        <span className="brand-mark"><Newspaper aria-hidden="true" /></span>
        <span className="brand-copy"><span className="brand-overline">INDEPENDENT WORLD DESK</span><strong>Мапперская Правда</strong></span>
      </a>
    </div>
  </header>
);
