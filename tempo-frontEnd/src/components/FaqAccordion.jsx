import { useState } from 'react';

export default function FaqAccordion({ items }) {
  const [open, setOpen] = useState(null);

  return (
    <div className="faq-list">
      {items.map((item, i) => (
        <div key={item.question} className={`faq-item glass-card ${open === i ? 'open' : ''}`}>
          <button
            type="button"
            className="faq-question"
            onClick={() => setOpen(open === i ? null : i)}
            aria-expanded={open === i}
          >
            <span>{item.question}</span>
            <span className="faq-icon">{open === i ? '−' : '+'}</span>
          </button>
          {open === i && <p className="faq-answer">{item.answer}</p>}
        </div>
      ))}
    </div>
  );
}
