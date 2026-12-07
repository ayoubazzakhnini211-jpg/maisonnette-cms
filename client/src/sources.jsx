// Libellés et couleurs des sources de trafic (back-office)
export const SOURCE_META = {
  instagram: { label: 'Instagram', color: '#d6249f' },
  tiktok: { label: 'TikTok', color: '#111111' },
  facebook: { label: 'Facebook', color: '#1877f2' },
  google: { label: 'Google', color: '#34a853' },
  youtube: { label: 'YouTube', color: '#ff0000' },
  snapchat: { label: 'Snapchat', color: '#e6c800' },
  pinterest: { label: 'Pinterest', color: '#bd081c' },
  whatsapp: { label: 'WhatsApp', color: '#25d366' },
  twitter: { label: 'X / Twitter', color: '#5b6670' },
  email: { label: 'E-mail', color: '#b7791f' },
  direct: { label: 'Direct', color: '#7b8782' },
  autre: { label: 'Autre site', color: '#a08e74' },
};

export const sourceMeta = (key) => SOURCE_META[key] || SOURCE_META.autre;

export function SourceTag({ source }) {
  const m = sourceMeta(source || 'direct');
  return (
    <span className="source-tag">
      <i style={{ background: m.color }} />
      {m.label}
    </span>
  );
}
