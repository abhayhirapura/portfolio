import { useEffect } from 'react';
import { api } from '../lib/api';

export function useAnalyticsPage(type = 'page_view', label) {
  useEffect(() => {
    api.track({ type, label });
  }, [type, label]);
}
