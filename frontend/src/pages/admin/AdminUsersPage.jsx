import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import Input from '../../components/Input';
import Pagination from '../../components/Pagination';
import Select from '../../components/Select';
import { TableSkeleton } from '../../components/Skeleton';
import StatusBadge from '../../components/StatusBadge';
import { ROLE_LABELS, USER_STATUS_META } from '../../constants/enums';
import { useAuth } from '../../context/useAuth';
import { extractApiError, formatDate } from '../../utils/format';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [keyword, setKeyword] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ content: [], page: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminApi
      .getUsers({
        keyword: keyword.trim() || undefined,
        role: role || undefined,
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
  }, [keyword, role, status, page]);

  const handleToggleLock = async () => {
    if (!target) return;
    const nextStatus = target.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    setUpdating(true);
    try {
      const updated = await adminApi.updateUserStatus(target.id, nextStatus);
      toast.success(nextStatus === 'LOCKED' ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản');
      setData((prev) => ({
        ...prev,
        content: prev.content.map((u) => (u.id === updated.id ? updated : u)),
      }));
      setTarget(null);
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#141715]">Quản lý người dùng</h1>

      <div className="grid gap-3 rounded-[12px] border border-[var(--color-border)] bg-white p-3 sm:grid-cols-4">
        <div className="sm:col-span-2">
          <Input
            aria-label="Tìm theo tên hoặc email"
            placeholder="Tìm theo họ tên hoặc email..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <Select
          aria-label="Lọc vai trò"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(0);
          }}
          placeholder="Tất cả vai trò"
          options={Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))}
        />
        <Select
          aria-label="Lọc trạng thái"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
          placeholder="Tất cả trạng thái"
          options={Object.entries(USER_STATUS_META).map(([value, meta]) => ({
            value,
            label: meta.label,
          }))}
        />
      </div>

      {loading ? (
        <TableSkeleton columns={5} rows={6} />
      ) : data.content.length === 0 ? (
        <EmptyState title="Không có người dùng nào" />
      ) : (
        <>
          <div className="overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white">
            <div tabIndex={0} role="region" aria-label="Bảng người dùng" className="table-wrapper">
              <table className="text-left text-sm">
                <thead className="bg-[#F0F0EC] text-xs font-semibold text-[#434A46] uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3">Người dùng</th>
                    <th scope="col" className="px-4 py-3">Vai trò</th>
                    <th scope="col" className="px-4 py-3">Trạng thái</th>
                    <th scope="col" className="px-4 py-3">Ngày tạo</th>
                    <th scope="col" className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {data.content.map((u) => {
                    const isSelf = u.id === currentUser?.id;
                    return (
                      <tr key={u.id} className="hover:bg-[#F7F7F4]">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#141715]">{u.fullName}</p>
                          <p className="text-xs text-[#59615D]">{u.email}</p>
                        </td>
                        <td className="px-4 py-3 text-[#434A46]">
                          {ROLE_LABELS[u.role] || u.role}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge type="user" status={u.status} />
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-[#59615D] tabular-nums">
                          {formatDate(u.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant={u.status === 'ACTIVE' ? 'danger' : 'outlineEmerald'}
                            disabled={isSelf}
                            onClick={() => setTarget(u)}
                          >
                            {isSelf ? 'Tài khoản hiện tại' : u.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        onConfirm={handleToggleLock}
        title={target?.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
        message={`Xác nhận ${target?.status === 'ACTIVE' ? 'khóa' : 'mở khóa'} tài khoản "${
          target?.email || ''
        }"?`}
        confirmText={target?.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa'}
        danger={target?.status === 'ACTIVE'}
        loading={updating}
      />
    </div>
  );
}
