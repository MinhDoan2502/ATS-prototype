import { Table, Select, Button, Typography, Tag, Space, Popconfirm, message, Tabs } from 'antd'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { auditApi } from '../../api'
import type { AuditLog } from '../../types'
import dayjs from 'dayjs'

const ACTION_COLORS: Record<string, string> = {
  LOGIN: 'blue', LOGOUT: 'default', CREATE_USER: 'green', UPDATE_USER: 'orange',
  CREATE_POSITION: 'green', UPDATE_POSITION: 'orange',
  UPLOAD_CV: 'purple', CONFIRM_PARSE: 'cyan',
  PIPELINE_UPDATE: 'gold', ASSIGN_INTERVIEW: 'volcano',
  SUBMIT_EVALUATION: 'lime', DELETE_CANDIDATE: 'red', RESTORE_CANDIDATE: 'green',
}

export default function AuditLogPage() {
  const qc = useQueryClient()
  const [entityType, setEntityType] = useState<string | undefined>()
  const [action, setAction] = useState<string | undefined>()

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['audit-logs', entityType, action],
    queryFn: () => auditApi.list({ entity_type: entityType, action }).then((r) => r.data),
  })

  const { data: deleted = [] } = useQuery({
    queryKey: ['deleted-candidates'],
    queryFn: () => auditApi.deletedCandidates().then((r) => r.data),
  })

  const restoreMutation = useMutation({
    mutationFn: (id: number) => auditApi.restore(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['deleted-candidates'] })
      message.success('Đã khôi phục hồ sơ')
    },
  })

  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 16 }}>Audit Log & Bảo mật</Typography.Title>

      <Tabs
        items={[
          {
            key: 'logs',
            label: 'Nhật ký hệ thống',
            children: (
              <>
                <Space style={{ marginBottom: 12 }}>
                  <Select
                    style={{ width: 160 }}
                    placeholder="Loại đối tượng"
                    allowClear
                    options={['user', 'candidate', 'position', 'cv_file', 'interview'].map((v) => ({ value: v, label: v }))}
                    onChange={setEntityType}
                  />
                  <Select
                    style={{ width: 200 }}
                    placeholder="Loại hành động"
                    allowClear
                    options={Object.keys(ACTION_COLORS).map((v) => ({ value: v, label: v }))}
                    onChange={setAction}
                  />
                </Space>
                <Table
                  dataSource={logs}
                  rowKey="id"
                  loading={isLoading}
                  size="small"
                  columns={[
                    { title: 'Thời gian', dataIndex: 'created_at', width: 140, render: (d) => dayjs(d).format('DD/MM/YYYY HH:mm') },
                    { title: 'Người dùng', dataIndex: 'user', render: (u) => u?.full_name || '—', width: 150 },
                    { title: 'Hành động', dataIndex: 'action', width: 160, render: (a) => <Tag color={ACTION_COLORS[a] || 'default'}>{a}</Tag> },
                    { title: 'Đối tượng', render: (_, r: AuditLog) => r.entity_type ? `${r.entity_type} #${r.entity_id}` : '—', width: 120 },
                    { title: 'Mô tả', dataIndex: 'description' },
                    { title: 'IP', dataIndex: 'ip_address', width: 120 },
                  ]}
                />
              </>
            ),
          },
          {
            key: 'deleted',
            label: `Hồ sơ đã ẩn (${deleted.length})`,
            children: (
              <Table
                dataSource={deleted as Array<{ id: number; full_name: string; email: string; updated_at: string }>}
                rowKey="id"
                size="small"
                columns={[
                  { title: 'Họ tên', dataIndex: 'full_name' },
                  { title: 'Email', dataIndex: 'email' },
                  { title: 'Ngày ẩn', dataIndex: 'updated_at', render: (d) => dayjs(d).format('DD/MM/YYYY') },
                  {
                    title: 'Thao tác',
                    render: (_, r: { id: number }) => (
                      <Popconfirm title="Khôi phục hồ sơ này?" onConfirm={() => restoreMutation.mutate(r.id)}>
                        <Button size="small" type="primary">Khôi phục</Button>
                      </Popconfirm>
                    ),
                  },
                ]}
              />
            ),
          },
        ]}
      />
    </div>
  )
}
