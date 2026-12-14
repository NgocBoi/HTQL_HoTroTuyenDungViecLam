import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import Input from '../../components/Input';
import Pagination from '../../components/Pagination';
import Select from '../../components/Select';
import { TableSkeleton } from '../../components/Skeleton';
import StatusBadge from '../../components/StatusBadge';
import { COMPANY_STATUS_META } from '../../constants/enums';
import { extractApiError } from '../../utils/format';

export default function AdminCompaniesPage() {
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ content: [], page: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [actionTarget, setActionTarget] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminApi
      .getCompanies({
        keyword: keyword.trim() || undefined,
        status: status || undefined,
        page,
        size: 10,
      })
      .then((res) => {
        if (!cancelled) setData(res || { content: [], page: 0, totalPages: 0 });
      })
      .catch((err) => {
        if (!cancelled) toast.error(extractApiError(err).message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [keyword, status, page]);

  const handleConfirm = async () => {
    if (!actionTarget) return;
    setUpdating(true);
    try {
      const updated = await adminApi.updateCompanyStatus(
        actionTarget.company.id,
        actionTarget.nextStatus,
      );
      toast.success('Cập nhật trạng thái công ty thành công');
      setData((prev) => ({
        ...prev,
        content: prev.content.map((c) => (c.id === updated.id ? updated : c)),
      }));
      setActionTarget(null);
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#141715]">Quản lý công ty</h1>

      <div className="flex flex-col gap-3 rounded-[12px] border border-[var(--color-border)] bg-white p-3 sm:flex-row">
        <div className="flex-1">
          <Input
            aria-label="Tìm tên công ty"
            placeholder="Tìm theo tên công ty..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="sm:w-52">
          <Select
            aria-label="Lọc trạng thái công ty"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
            placeholder="Tất cả trạng thái"
            options={Object.entries(COMPANY_STATUS_META).map(([value, meta]) => ({
              value,
              label: meta.label,
            }))}
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton columns={5} rows={6} />
      ) : data.content.length === 0 ? (
        <EmptyState title="Không có công ty nào" />
      ) : (
        <>
          <div className="overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white">
            <div tabIndex={0} role="region" aria-label="Bảng công ty" className="table-wrapper">
              <table className="text-left text-sm">
                <thead className="bg-[#F0F0EC] text-xs font-semibold text-[#434A46] uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3">Công ty</th>
                    <th scope="col" className="px-4 py-3">Địa điểm</th>
                    <th scope="col" className="px-4 py-3 text-right">Tin mở</th>
                    <th scope="col" className="px-4 py-3">Trạng thái</th>
                    <th scope="col" className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {data.content.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F7F7F4]">
                      <td className="px-4 py-3">
                        <Link
                          to={`/companies/${c.id}`}
                          className="font-semibold text-[#141715] hover:text-[#0E6648]"
                        >
                          {c.name}
                        </Link>
                        <p className="text-xs text-[#59615D]">{c.email}</p>
                      </td>
                      <td className="px-4 py-3 text-[#434A46]">{c.provinceName || '—'}</td>
                      <td className="px-4 py-3 text-right text-[#141715] tabular-nums">
                        {c.openJobCount ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge type="company" status={c.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          {c.status !== 'ACTIVE' && (
                            <Button
                              size="sm"
                              onClick={() => setActionTarget({ company: c, nextStatus: 'ACTIVE' })}
                            >
                              Duyệt hoạt động
                            </Button>
                          )}
                          {c.status !== 'SUSPENDED' && (
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() =>
                                setActionTarget({ company: c, nextStatus: 'SUSPENDED' })
                              }
                            >
                              Đình chỉ
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(actionTarget)}
        onClose={() => setActionTarget(null)}
        onConfirm={handleConfirm}
        title="Cập nhật trạng thái công ty"
        message={`Chuyển công ty "${actionTarget?.company?.name || ''}" sang trạng thái "${
          COMPANY_STATUS_META[actionTarget?.nextStatus]?.label || ''
        }"?`}
        confirmText="Xác nhận"
        danger={actionTarget?.nextStatus === 'SUSPENDED'}
        loading={updating}
      />
    </div>
  );
}
