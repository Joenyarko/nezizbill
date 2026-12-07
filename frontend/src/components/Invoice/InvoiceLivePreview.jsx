// frontend/src/components/Invoice/InvoiceLivePreview.jsx
import React from 'react';
import TemplateModern from '../Templates/TemplateModern';
import TemplateExecutive from '../Templates/TemplateExecutive';
import TemplateCreative from '../Templates/TemplateCreative';
import TemplateClassic from '../Templates/TemplateClassic';
import TemplateTech from '../Templates/TemplateTech';
import TemplateCompact from '../Templates/TemplateCompact';

export default function InvoiceLivePreview({ invoice, business, elementId = 'invoice-preview-capture' }) {
  const templateKey = invoice?.template || 'modern';

  const renderTemplate = () => {
    switch (templateKey) {
      case 'executive':
        return <TemplateExecutive invoice={invoice} business={business} />;
      case 'creative':
        return <TemplateCreative invoice={invoice} business={business} />;
      case 'classic':
        return <TemplateClassic invoice={invoice} business={business} />;
      case 'tech':
        return <TemplateTech invoice={invoice} business={business} />;
      case 'compact':
        return <TemplateCompact invoice={invoice} business={business} />;
      case 'modern':
      default:
        return <TemplateModern invoice={invoice} business={business} />;
    }
  };

  return (
    <div id={elementId} style={{ width: '100%', maxWidth: '850px', margin: '0 auto' }}>
      {renderTemplate()}
    </div>
  );
}
