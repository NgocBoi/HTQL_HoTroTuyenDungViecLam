import client from './client';

const cleanParams = (params = {}) => {
  const out = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      out[k] = v;
    }
  });
  return out;
};

export const authApi = {
  register: (data) => client.post('/auth/register', data).then((r) => r.data),
  login: (data) => client.post('/auth/login', data).then((r) => r.data),
};

export const userApi = {
  getMe: () => client.get('/users/me').then((r) => r.data),
  updateMe: (data) => client.put('/users/me', data).then((r) => r.data),
  changePassword: (data) => client.put('/users/me/password', data),
};

export const fileApi = {
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return client
      .post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
};

export const catalogApi = {
  getOccupations: () => client.get('/occupations').then((r) => r.data),
  getProvinces: () => client.get('/provinces').then((r) => r.data),
};

export const jobApi = {
  search: (params) => client.get('/jobs', { params: cleanParams(params) }).then((r) => r.data),
  getById: (id) => client.get(`/jobs/${id}`).then((r) => r.data),
  create: (data) => client.post('/jobs', data).then((r) => r.data),
  update: (id, data) => client.put(`/jobs/${id}`, data).then((r) => r.data),
  updateStatus: (id, status) => client.patch(`/jobs/${id}/status`, { status }).then((r) => r.data),
  getEmployerJobs: (params) =>
    client.get('/employer/jobs', { params: cleanParams(params) }).then((r) => r.data),
  getEmployerDashboard: () => client.get('/employer/dashboard').then((r) => r.data),
};

export const companyApi = {
  list: (params) => client.get('/companies', { params: cleanParams(params) }).then((r) => r.data),
  getById: (id) => client.get(`/companies/${id}`).then((r) => r.data),
  getJobs: (id, params) =>
    client.get(`/companies/${id}/jobs`, { params: cleanParams(params) }).then((r) => r.data),
  getMyCompany: () => client.get('/employer/company').then((r) => r.data),
  createMyCompany: (data) => client.post('/employer/company', data).then((r) => r.data),
  updateMyCompany: (data) => client.put('/employer/company', data).then((r) => r.data),
};

export const cvApi = {
  list: () => client.get('/cvs').then((r) => r.data),
  getById: (id) => client.get(`/cvs/${id}`).then((r) => r.data),
  create: (data) => client.post('/cvs', data).then((r) => r.data),
  update: (id, data) => client.put(`/cvs/${id}`, data).then((r) => r.data),
  remove: (id) => client.delete(`/cvs/${id}`),
};

export const applicationApi = {
  apply: (data) => client.post('/applications', data).then((r) => r.data),
  getMyApplications: (params) =>
    client.get('/applications/me', { params: cleanParams(params) }).then((r) => r.data),
  withdraw: (id) => client.patch(`/applications/${id}/withdraw`).then((r) => r.data),
  getByJob: (jobId, params) =>
    client.get(`/jobs/${jobId}/applications`, { params: cleanParams(params) }).then((r) => r.data),
  getEmployerApplications: (params) =>
    client.get('/employer/applications', { params: cleanParams(params) }).then((r) => r.data),
  getById: (id) => client.get(`/applications/${id}`).then((r) => r.data),
  updateStatus: (id, data) => client.patch(`/applications/${id}/status`, data).then((r) => r.data),
};

export const savedApi = {
  getSavedJobs: (params) =>
    client.get('/saved-jobs', { params: cleanParams(params) }).then((r) => r.data),
  saveJob: (jobId) => client.post(`/saved-jobs/${jobId}`),
  unsaveJob: (jobId) => client.delete(`/saved-jobs/${jobId}`),
  getFollowedCompanies: (params) =>
    client.get('/followed-companies', { params: cleanParams(params) }).then((r) => r.data),
  followCompany: (companyId) => client.post(`/followed-companies/${companyId}`),
  unfollowCompany: (companyId) => client.delete(`/followed-companies/${companyId}`),
};

export const notificationApi = {
  list: (params) =>
    client.get('/notifications', { params: cleanParams(params) }).then((r) => r.data),
  unreadCount: () => client.get('/notifications/unread-count').then((r) => r.data),
  markRead: (id) => client.patch(`/notifications/${id}/read`),
  markAllRead: () => client.patch('/notifications/read-all'),
};

export const adminApi = {
  statistics: () => client.get('/admin/statistics').then((r) => r.data),
  getUsers: (params) =>
    client.get('/admin/users', { params: cleanParams(params) }).then((r) => r.data),
  updateUserStatus: (id, status) =>
    client.patch(`/admin/users/${id}/status`, { status }).then((r) => r.data),
  getCompanies: (params) =>
    client.get('/admin/companies', { params: cleanParams(params) }).then((r) => r.data),
  updateCompanyStatus: (id, status) =>
    client.patch(`/admin/companies/${id}/status`, { status }).then((r) => r.data),
  getJobs: (params) =>
    client.get('/admin/jobs', { params: cleanParams(params) }).then((r) => r.data),
  updateJobStatus: (id, data) => client.patch(`/admin/jobs/${id}/status`, data).then((r) => r.data),
  getAuditLogs: (params) =>
    client.get('/admin/audit-logs', { params: cleanParams(params) }).then((r) => r.data),
};
