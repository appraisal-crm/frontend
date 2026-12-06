import { nextManualRequestStatus, type AppraisalRequest } from '@appraisal/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '../../lib/useApi';

const REQUESTS_KEY = ['office', 'requests'] as const;

export function useRequests(page: number, limit: number) {
  const api = useApi();
  return useQuery({
    queryKey: [...REQUESTS_KEY, page, limit],
    queryFn: () => api.requests.listPage({ page, limit }),
  });
}

export function useAdvanceStatus() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (request: AppraisalRequest) => {
      const next = nextManualRequestStatus(request.status);
      if (!next) return Promise.reject(new Error('Заявка уже на финальной стадии'));
      return api.requests.changeStatus(request.id, next);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: REQUESTS_KEY }),
  });
}
