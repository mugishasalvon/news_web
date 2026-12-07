const sanitizeHtml = require('sanitize-html');

const ALLOWED_TAGS = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'br', 'hr',
  'b', 'strong', 'i', 'em', 'u', 'strike', 's', 'sub', 'sup',
  'code', 'pre',
  'ul', 'ol', 'li',
  'blockquote',
  'a', 'img',
  'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tr', 'td', 'th', 'caption',
];

const ALLOWED_ATTRS = {
  a: ['href', 'title', 'target', 'rel'],
  img: ['src', 'alt', 'width', 'height'],
  figure: ['class'],
  figcaption: [],
  table: ['class'],
  th: ['colspan', 'rowspan'],
  td: ['colspan', 'rowspan'],
};

const sanitize = (html) => {
  return sanitizeHtml(html || '', {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTRS,
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: { img: ['http', 'https', 'data'] },
    disallowedTagsMode: 'discard',
  });
};

module.exports = { sanitize };
