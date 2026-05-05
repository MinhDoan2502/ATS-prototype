import { Table, Button, Tag, Space, Modal, Form, Input, Select, Typography, Switch, message } from 'antd'
import { PlusOutlined, EditOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { usersApi } from '../../api'
import type { User } from '../../types'
import { ROLE_LABELS } from '../../types'
import dayjs from 'dayjs'

const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([v, l]) => ({ value: v, label: l }))

export default function UsersPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [form] = Form.useForm()

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.list().then((r) => r.data),
  })

  const saveMutation = useMutation({
    mutationFn: (values: Partial<User> & { password?: string }) =>
      editing ? usersApi.update(editing.id, values) : usersApi.create(values as Partial<User> & { password: string }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] })
      setModalOpen(false)
      form.resetFields()
      setEditing(null)
      message.success(editing ? 'Đã cập nhật tài khoản' : 'Đã tạo tài khoản mới')
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      message.error(msg || 'Lưu thất bại')
    },
  })

  const openEdit = (user: User) => {
    setEditing(user)
    form.setFieldsValue({ ...user, password: '' })
    setModalOpen(true)
  }
  const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true) }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>Quản lý Người dùng</Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Tạo tài khoản</Button>
      </div>

      <Table
        dataSource={users}
        rowKey="id"
        loading={isLoading}
        columns={[
          { title: 'Tên đăng nhập', dataIndex: 'username', render: (u, r) => <a onClick={() => openEdit(r)}>{u}</a> },
          { title: 'Họ tên', dataIndex: 'full_name' },
          { title: 'Email', dataIndex: 'email' },
          { title: 'Vai trò', dataIndex: 'role', render: (r) => <Tag color="blue">{ROLE_LABELS[r as keyof typeof ROLE_LABELS]}</Tag> },
          { title: 'Trạng thái', dataIndex: 'is_active', render: (a) => <Tag color={a ? 'success' : 'error'}>{a ? 'Hoạt động' : 'Vô hiệu'}</Tag> },
          { title: 'Lần đăng nhập cuối', dataIndex: 'last_login', render: (d) => d ? dayjs(d).format('DD/MM/YYYY HH:mm') : '—' },
          { title: '', render: (_, r) => <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)}>Sửa</Button> },
        ]}
      />

      <Modal
        title={editing ? 'Cập nhật tài khoản' : 'Tạo tài khoản mới'}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditing(null) }}
        onOk={() => form.submit()}
        confirmLoading={saveMutation.isPending}
      >
        <Form form={form} layout="vertical" onFinish={(v) => saveMutation.mutate(v)}>
          {!editing && (
            <Form.Item name="username" label="Tên đăng nhập" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          )}
          <Form.Item name="full_name" label="Họ tên" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="role" label="Vai trò" rules={[{ required: true }]}>
            <Select options={ROLE_OPTIONS} />
          </Form.Item>
          <Form.Item name="password" label={editing ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu'} rules={editing ? [] : [{ required: true }]}>
            <Input.Password placeholder="Tối thiểu 8 ký tự, chứa chữ và số" />
          </Form.Item>
          {editing && (
            <Form.Item name="is_active" label="Trạng thái" valuePropName="checked">
              <Switch checkedChildren="Hoạt động" unCheckedChildren="Vô hiệu hóa" />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  )
}
