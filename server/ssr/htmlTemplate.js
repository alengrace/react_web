// Characters that could close the <script> tag (<) or break JS parsing (U+2028, U+2029).
const UNSAFE_CHARS = new RegExp(`[<${String.fromCharCode(0x2028, 0x2029)}]`, 'g');
const BACKSLASH = String.fromCharCode(92);
const toUnicodeEscape = (ch) => `${BACKSLASH}u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`;

// XSS-safe embedding of the Redux state in the page.
const serializeForScript = (value) => JSON.stringify(value).replace(UNSAFE_CHARS, toUnicodeEscape);

export default function htmlTemplate({ html, state, scripts, title = 'On-Demand Services' }) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="Book trusted local professionals on demand." />
    <title>${title}</title>
    <link rel="stylesheet" href="/static/styles.css" />
    ${scripts.map((src) => `<link rel="preload" as="script" href="${src}" />`).join('\n    ')}
  </head>
  <body>
    <div id="root">${html}</div>
    <script>window.__PRELOADED_STATE__ = ${serializeForScript(state)};</script>
    ${scripts.map((src) => `<script src="${src}" defer></script>`).join('\n    ')}
  </body>
</html>`;
}
