import { Table, Button, Tag, Space, Modal, Form, Input, InputNumber, Select, Typography, Popconfirm, Badge } from 'antd'
import { PlusOutlined, EditOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { positionsApi } from '../../api'
import type { JobPosition } from '../../types'
import { useAuthStore } from '../../store/auth'
import dayjs from 'dayjs'

export default function PositionsPage() {
  const qc = useQueryClient()
  const { isRole } = useAuthStore()
  const canManage = isRole('hr_manager', 'admin')

  const { data: positions = [], isLoading } = useQuery({
    queryKey: ['positions'],
    queryFn: () => positionsApi.list().then((r) => r.data),
  })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<JobPosition | null>(null)
  const [form] = Form.useForm()

  const saveMutation = useMutation({
    mutationFn: (values: Partial<JobPosition>) =>
      editing ? positionsApi.update(editing.id, values) : positionsApi.create(values),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['positions'] })
      setModalOpen(false)
      form.resetFields()
      setEditing(null)
    },
  })

  const toggleStatus = useMutation({
    mutationFn: (pos: JobPosition) =>
      positionsApi.update(pos.id, { status: pos.status === 'open' ? 'closed' : 'open' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['positions'] }),
  })

  const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (pos: JobPosition) => {
    setEditing(pos)
    form.setFieldsValue(pos)
    setModalOpen(true)
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>Vị trí Tuyển dụng</Typography.Title>
        {canManage && <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Tạo vị trí mới</Button>}
      </div>

      <Table
        dataSource={positions}
        rowKey="id"
        loading={isLoading}
        columns={[
          { title: 'Vị trí', dataIndex: 'title', render: (t, r) => <a onClick={() => openEdit(r)}>{t}</a> },
          { title: 'Phòng ban', dataIndex: 'department' },
          { title: 'HC', dataIndex: 'headcount', align: 'center', width: 60 },
          { title: 'Ứng viên', dataIndex: 'candidate_count', align: 'center', width: 90,
            render: (c) => <Badge count={c} showZero color="#1677ff" /> },
          { title: 'Trạng thái', dataIndex: 'status', width: 120,
            render: (s) => <Tag color={s === 'open' ? 'success' : 'default'}>{s === 'open' ? 'Đang tuyển' : 'Đã đóng'}</Tag> },
          { title: 'Ngày tạo', dataIndex: 'created_at', width: 110,
            render: (d) => dayjs(d).format('DD/MM/YYYY') },
          {
            title: 'Thao tác', width: 160,
            render: (_, record) => canManage && (
              <Space>
                <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)}>Sửa</Button>
                <Popconfirm
                  title={record.status === 'open' ? 'Đóng vị trí này?' : 'Mở lại vị trí này?'}
                  onConfirm={() => toggleStatus.mutate(record)}
                >
                  <Button size="small" danger={record.status === 'open'}>
                    {record.status === 'open' ? 'Đóng' : 'Mở lại'}
                  </Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Cập nhật vị trí' : 'Tạo vị trí tuyển dụng'}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditing(null) }}
        onOk={() => form.submit()}
        confirmLoading={saveMutation.isPending}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={(v) => saveMutation.mutate(v)}>
          <Form.Item name="title" label="Tên vị trí" rules={[{ required: true }]}>
            <Input placeholder="VD: Senior Frontend Developer" />
          </Form.Item>
          <Form.Item name="department" label="Phòng ban">
            <Input placeholder="VD: Engineering" />
          </Form.Item>
          <Form.Item name="headcount" label="Số lượng cần tuyển" initialValue={1}>
            <InputNumber min={1} max={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="description" label="Mô tả công việc">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="requirements" label="Yêu cầu ứng viên">
            <Input.TextArea rows={3} />
          </Form.Item>
          {editing && (
            <Form.Item name="status" label="Trạng thái">
              <Select options={[{ value: 'open', label: 'Đang tuyển' }, { value: 'closed', label: 'Đã đóng' }]} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  )
}
