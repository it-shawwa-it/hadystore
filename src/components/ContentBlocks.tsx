/**
 * محرك عرض محتوى بسيط من الإعدادات:
 * - سطر يبدأ بـ "## " عنوان رئيسي
 * - سطر يبدأ بـ "### " عنوان فرعي
 * - أسطر تبدأ بـ "- " قائمة نقطية
 * - غير ذلك فقرة نصية
 */
export default function ContentBlocks({ text }: { text?: string | null }) {
  if (!text || !text.trim()) return null;
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let listKey = 0;
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }
    if (line.startsWith('## ')) {
      blocks.push(<h2 key={blocks.length}>{line.slice(3)}</h2>);
      i++;
    } else if (line.startsWith('### ')) {
      blocks.push(<h3 key={blocks.length} style={{ margin: '18px 0 8px', fontSize: '1.15rem' }}>{line.slice(4)}</h3>);
      i++;
    } else if (line.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul key={`list-${listKey++}`}>
          {items.map((it, idx) => <li key={idx}>{it}</li>)}
        </ul>,
      );
    } else {
      blocks.push(<p key={blocks.length} style={{ marginBottom: 12 }}>{line}</p>);
      i++;
    }
  }
  return <div className="content-blocks">{blocks}</div>;
}
