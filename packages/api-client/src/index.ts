export * from './types';
export * from './status';

import type {
  AddPhotoResponse,
  ApartmentCalculationInput,
  ApartmentCalculationResult,
  ApartmentFormulaConfig,
  Appraisal,
  AppraisalRequest,
  Comparable,
  CreateRequestInput,
  Inspection,
  InspectionContact,
  Inspector,
  RequestStatus,
  UpdateAppraisalInput,
  UpdateInspectionInput,
  UploadReportResponse,
  Photo,
} from './types';

export interface ApiClientConfig {
  requestApiUrl: string;
  inspectApiUrl: string;
  /** Needed by the office and the client report download. */
  reviewApiUrl?: string;
  /** Returns the current bearer token, or undefined when logged out. */
  getToken: () => string | undefined;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: unknown,
  ) {
    super(`API error ${status}`);
    this.name = 'ApiError';
  }
}

function makeRequest(baseUrl: string, getToken: () => string | undefined) {
  return async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
    const token = getToken();
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const text = await res.text();
    const data = text ? (JSON.parse(text) as unknown) : undefined;
    if (!res.ok) throw new ApiError(res.status, data);
    return data as T;
  };
}

export interface PageOptions {
  page: number;
  limit: number;
}

export type ListResponse<T> = T[] | { data: T[]; page: number; limit: number };

function listPath(path: string, options?: PageOptions): string {
  return options ? `${path}?page=${options.page}&limit=${options.limit}` : path;
}

export interface ApiClient {
  requests: {
    create: (input: CreateRequestInput) => Promise<AppraisalRequest>;
    list: () => Promise<AppraisalRequest[]>;
    listPage: (options: PageOptions) => Promise<ListResponse<AppraisalRequest>>;
    get: (id: string) => Promise<AppraisalRequest>;
    changeStatus: (id: string, status: RequestStatus) => Promise<AppraisalRequest>;
    update: (id: string, fields: Partial<Pick<AppraisalRequest, 'object_type' | 'address'>>) => Promise<AppraisalRequest>;
  };
  inspections: {
    list: (options?: PageOptions) => Promise<ListResponse<Inspection>>;
    get: (id: string) => Promise<Inspection>;
    getContact: (id: string) => Promise<InspectionContact>;
    update: (id: string, input: UpdateInspectionInput) => Promise<Inspection>;
    addPhoto: (id: string, filename: string) => Promise<AddPhotoResponse>;
    confirmPhoto: (id: string, key: string) => Promise<Photo>;
    downloadPhoto: (id: string, photoId: string) => Promise<{ url: string }>;
    complete: (id: string) => Promise<Inspection>;
    listInspectors: () => Promise<Inspector[]>;
  };
  appraisals: {
    list: (options?: PageOptions) => Promise<ListResponse<Appraisal>>;
    /** The appraisal of a request — 0/1-element list from the backend. */
    getByRequest: (requestId: string) => Promise<Appraisal | null>;
    get: (id: string) => Promise<Appraisal>;
    update: (id: string, input: UpdateAppraisalInput) => Promise<Appraisal>;
    addComparable: (id: string, data: Record<string, unknown>) => Promise<Comparable>;
    deleteComparable: (id: string, comparableId: string) => Promise<void>;
    uploadReport: (id: string, filename: string) => Promise<UploadReportResponse>;
    confirmReport: (id: string, key: string) => Promise<void>;
    complete: (id: string) => Promise<Appraisal>;
    calculateApartment: (id: string, input: ApartmentCalculationInput) => Promise<Appraisal>;
  };
  downloadReport: (requestId: string) => Promise<{ url: string }>;
  formulas: {
    getApartmentConfig: () => Promise<ApartmentFormulaConfig>;
    updateApartmentConfig: (config: ApartmentFormulaConfig) => Promise<ApartmentFormulaConfig>;
    resetApartmentConfig: () => Promise<ApartmentFormulaConfig>;
    calculateApartment: (input: ApartmentCalculationInput) => Promise<ApartmentCalculationResult>;
  };
}

export function createApiClient(config: ApiClientConfig): ApiClient {
  const reqApi = makeRequest(config.requestApiUrl, config.getToken);
  const inspApi = makeRequest(config.inspectApiUrl, config.getToken);
  const reviewApi = makeRequest(config.reviewApiUrl ?? '', config.getToken);

  return {
    requests: {
      create: (input) => reqApi('POST', '/requests', input),
      // request-service returns a bare array for clients but a paginated
      // envelope for appraiser/admin — normalise to an array either way.
      list: async () => {
        const res = await reqApi<AppraisalRequest[] | { data: AppraisalRequest[] }>('GET', '/requests');
        return Array.isArray(res) ? res : res.data;
      },
      listPage: (options) => reqApi('GET', listPath('/requests', options)),
      get: (id) => reqApi('GET', `/requests/${id}`),
      changeStatus: (id, status) => reqApi('PATCH', `/requests/${id}/status`, { status }),
      update: (id, fields) => reqApi('PATCH', `/requests/${id}`, fields),
    },
    inspections: {
      list: (options) => inspApi('GET', listPath('/inspections', options)),
      get: (id) => inspApi('GET', `/inspections/${id}`),
      getContact: (id) => reqApi('GET', `/inspections/${id}/contact`),
      update: (id, input) => inspApi('PATCH', `/inspections/${id}`, input),
      addPhoto: (id, filename) => inspApi('POST', `/inspections/${id}/photos`, { filename }),
      confirmPhoto: (id, key) => inspApi('POST', `/inspections/${id}/photos/confirm`, { s3_key: key }),
      downloadPhoto: (id, photoId) => inspApi('GET', `/inspections/${id}/photos/${photoId}`),
      complete: (id) => inspApi('POST', `/inspections/${id}/complete`),
      listInspectors: () => inspApi('GET', '/inspectors'),
    },
    appraisals: {
      list: (options) => reviewApi('GET', listPath('/appraisals', options)),
      getByRequest: async (requestId) => {
        const res = await reviewApi<Appraisal[]>('GET', `/appraisals?request_id=${requestId}`);
        return res[0] ?? null;
      },
      get: (id) => reviewApi('GET', `/appraisals/${id}`),
      update: (id, input) => reviewApi('PATCH', `/appraisals/${id}`, input),
      addComparable: (id, data) => reviewApi('POST', `/appraisals/${id}/comparables`, { data }),
      deleteComparable: (id, comparableId) =>
        reviewApi('DELETE', `/appraisals/${id}/comparables/${comparableId}`),
      uploadReport: (id, filename) => reviewApi('POST', `/appraisals/${id}/report`, { filename }),
      confirmReport: (id, key) => reviewApi('POST', `/appraisals/${id}/report/confirm`, { s3_key: key }),
      complete: (id) => reviewApi('POST', `/appraisals/${id}/complete`),
      calculateApartment: (id, input) => reviewApi('POST', `/appraisals/${id}/calculate-apartment`, input),
    },
    downloadReport: (requestId) => reviewApi('GET', `/reports/${requestId}`),
    formulas: {
      getApartmentConfig: () => reviewApi('GET', '/settings/apartment-formula'),
      updateApartmentConfig: (cfg) => reviewApi('PUT', '/settings/apartment-formula', cfg),
      resetApartmentConfig: () => reviewApi('POST', '/settings/apartment-formula/reset'),
      calculateApartment: (input) => reviewApi('POST', '/calculate/apartment', input),
    },
  };
}
