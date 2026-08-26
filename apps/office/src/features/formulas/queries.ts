import {
  type ApartmentCalculationInput,
  type ApartmentCalculationResult,
  type ApartmentFormulaConfig,
} from '@appraisal/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '../../lib/useApi';

export function useApartmentFormulaConfig() {
  const api = useApi();
  return useQuery<ApartmentFormulaConfig>({
    queryKey: ['office', 'formulas', 'apartment'],
    queryFn: () => api.formulas.getApartmentConfig(),
  });
}

export function useUpdateApartmentFormulaConfig() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cfg: ApartmentFormulaConfig) => api.formulas.updateApartmentConfig(cfg),
    onSuccess: (updated) => {
      queryClient.setQueryData(['office', 'formulas', 'apartment'], updated);
    },
  });
}

export function useResetApartmentFormulaConfig() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.formulas.resetApartmentConfig(),
    onSuccess: (reset) => {
      queryClient.setQueryData(['office', 'formulas', 'apartment'], reset);
    },
  });
}

export function useCalculateApartment() {
  const api = useApi();
  return useMutation<ApartmentCalculationResult, Error, ApartmentCalculationInput>({
    mutationFn: (input) => api.formulas.calculateApartment(input),
  });
}
