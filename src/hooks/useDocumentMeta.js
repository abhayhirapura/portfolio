import { useEffect } from 'react';

export function useDocumentMeta(title, description) {
  useEffect(() => {
    const previousTitle = document.title;
    if (title) document.title = title;
    let tag = document.querySelector('meta[name="description"]');
    const previous = tag?.getAttribute('content');
    if (description && tag) tag.setAttribute('content', description);
    return () => {
      document.title = previousTitle;
      if (description && tag && previous) tag.setAttribute('content', previous);
    };
  }, [title, description]);
}
