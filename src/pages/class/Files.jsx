import { useRef } from 'react';
import { useFileUrl, formatSize, MAX_FILE } from '../../lib/store.js';
import { FileIcon, Download, Close, Paperclip } from '../../components/Icons.jsx';

export const isImage = (f) => (f.type || '').startsWith('image/');

/* one saved image, shown small; opens full size in a new tab */
export function SavedImage({ file, className }) {
  const url = useFileUrl(file.id);
  return (
    <a className={`cl-img${className ? ` ${className}` : ''}`} href={url || undefined} target="_blank" rel="noreferrer" title={file.name}>
      {url ? <img src={url} alt={file.name} /> : <span className="cl-img__wait" />}
    </a>
  );
}

/* one saved file of any other kind, with a download link */
export function SavedFile({ file }) {
  const url = useFileUrl(file.id);
  return (
    <a className="cl-file" href={url || undefined} download={file.name} aria-disabled={!url}>
      <FileIcon size={20} className="cl-file__icon" />
      <span className="cl-file__name">{file.name}</span>
      <span className="cl-file__size">{formatSize(file.size)}</span>
      <Download size={16} className="cl-file__dl" />
    </a>
  );
}

export function SavedFiles({ files = [] }) {
  if (!files.length) return null;
  const imgs = files.filter(isImage);
  const others = files.filter((f) => !isImage(f));
  return (
    <div className="cl-files">
      {imgs.length > 0 && <div className="cl-files__imgs">{imgs.map((f) => <SavedImage key={f.id} file={f} />)}</div>}
      {others.map((f) => <SavedFile key={f.id} file={f} />)}
    </div>
  );
}

/* files picked but not sent yet */
export function PendingFiles({ files, onRemove }) {
  if (!files.length) return null;
  return (
    <ul className="cl-pending">
      {files.map((f, i) => (
        <li key={`${f.name}-${i}`}>
          <Paperclip size={14} />
          <span className="cl-pending__name">{f.name}</span>
          <span className="cl-pending__size">{formatSize(f.size)}</span>
          <button type="button" aria-label={`${f.name} 빼기`} onClick={() => onRemove(i)}><Close size={14} /></button>
        </li>
      ))}
    </ul>
  );
}

/* hidden file picker; returns accepted files and a message for too-large ones */
export function useFilePicker(onPick, accept) {
  const ref = useRef(null);
  const input = (
    <input
      ref={ref}
      type="file"
      multiple
      accept={accept}
      hidden
      onChange={(e) => {
        const list = Array.from(e.target.files || []);
        e.target.value = '';
        const ok = list.filter((f) => f.size <= MAX_FILE);
        const tooBig = list.length - ok.length;
        onPick(ok, tooBig ? `${tooBig}개 파일은 20MB가 넘어서 뺐어요.` : '');
      }}
    />
  );
  return [input, () => ref.current?.click()];
}
