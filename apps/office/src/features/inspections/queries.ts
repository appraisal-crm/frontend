import type { UpdateInspectionInput } from '@appraisal/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '../../lib/useApi';

const INSPECTIONS_KEY = ['office', 'inspections'] as const;
const inspectionKey = (id: string) => ['office', 'inspection', id] as const;

export function useInspections(page: number, limit: number) {
  const api = useApi();
  return useQuery({
    queryKey: [...INSPECTIONS_KEY, page, limit],
    queryFn: () => api.inspections.list({ page, limit }),
  });
}

export function useInspectors(enabled: boolean) {
  const api = useApi();
  return useQuery({
    queryKey: ['office', 'inspectors'],
    queryFn: () => api.inspections.listInspectors(),
    enabled,
  });
}

export function useInspection(id: string) {
  const api = useApi();
  return useQuery({
    queryKey: inspectionKey(id),
    queryFn: () => api.inspections.get(id),
  });
}

export function useInspectionContact(id: string, inspectorId: string | undefined) {
  const api = useApi();
  return useQuery({
    queryKey: ['office', 'inspection-contact', id, inspectorId],
    queryFn: () => api.inspections.getContact(id),
    enabled: Boolean(inspectorId),
    gcTime: 0,
    retry: false,
  });
}

export function useUpdateInspection(id: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateInspectionInput) => api.inspections.update(id, input),
    onSuccess: (updated) => {
      qc.setQueryData(inspectionKey(id), updated);
      void qc.invalidateQueries({ queryKey: INSPECTIONS_KEY });
    },
  });
}

export function useAddPhoto(id: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const slot = await api.inspections.addPhoto(id, file.name);
      const put = await fetch(slot.upload_url, {
        method: 'PUT',
        headers: { 'If-None-Match': '*' },
        body: file,
      });
      if (!put.ok) throw new Error(`Upload failed with HTTP ${put.status}`);
      return api.inspections.confirmPhoto(id, slot.photo.s3_key);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: inspectionKey(id) }),
  });
}

export function useCompleteInspection() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.inspections.complete(id),
    onSuccess: (updated, id) => {
      qc.setQueryData(inspectionKey(id), updated);
      void qc.invalidateQueries({ queryKey: INSPECTIONS_KEY });
    },
  });
}

export function useAssignInspector() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, inspectorId }: { id: string; inspectorId: string }) =>
      api.inspections.update(id, { inspector_id: inspectorId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: INSPECTIONS_KEY }),
  });
}
