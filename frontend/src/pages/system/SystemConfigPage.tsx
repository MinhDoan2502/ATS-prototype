import { Table, Input, Button, Typography, Card, Tabs, Tag, Popconfirm, Space, message, Form, Modal } from 'antd'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { configApi } from '../../api'

export default function SystemConfigPage() {
  const qc = useQueryClient()
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [keywordModal, setKeywordModal] = useState(false)
  const [kwForm] = Form.useForm()

  const { data: configs = [], isLoading } = useQuery({
    queryKey: ['configs'],
    queryFn: () => configApi.list().then((r) => r.data),
  })

  const { data: keywords = [] } = useQuery({
    queryKey: ['keywords'],
    queryFn: () => configApi.listKeywords().then((r) => r.data),
  })

  const updateConfig = useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) => configApi.update(key, value),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['configs'] })
      setEditingKey(null)
      message.success('Đã cập nhật cấu hình')
    },
  })

  const createKeyword = useMutation({
    mutationFn: (values: { keyword: string; category?: string }) => configApi.createKeyword(values.keyword, values.category),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['keywords'] })
      setKeywordModal(false)
      kwForm.resetFields()
      message.success('Đã thêm từ khóa')
    },
  })

  const deleteKeyword = useMutation({
    mutationFn: (id: number) => configApi.deleteKeyword(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['keywords'] }),
  })

  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 16 }}>Cấu hình Hệ thống</Typography.Title>

      <Tabs
        items={[
          {
            key: 'config',
            label: 'Thông số hệ thống',
            children: (
              <Table
                dataSource={configs as Array<{ key: string; value: string | null; description: string | null }>}
                rowKey="key"
                loading={isLoading}
                size="small"
                columns={[
                  { title: 'Tham số', dataIndex: 'key', width: 240, render: (k) => <code>{k}</code> },
                  { title: 'Mô tả', dataIndex: 'description' },
                  {
                    title: 'Giá trị', dataIndex: 'value', width: 200,
                    render: (v, r) =>
                      editingKey === r.key ? (
                        <Space>
                          <Input size="small" value={editValue} onChange={(e) => setEditValue(e.target.value)} style={{ width: 120 }} />
                          <Button size="small" type="primary" onClick={() => updateConfig.mutate({ key: r.key, value: editValue })}>Lưu</Button>
                          <Button size="small" onClick={() => setEditingKey(null)}>Hủy</Button>
                        </Space>
                      ) : (
                        <Space>
                          <Tag>{v}</Tag>
                          <Button size="small" onClick={() => { setEditingKey(r.key); setEditValue(v || '') }}>Sửa</Button>
                        </Space>
                      ),
                  },
                ]}
              />
            ),
          },
          {
            key: 'keywords',
            label: 'Từ khóa chuẩn',
            children: (
              <>
                <Button type="primary" style={{ marginBottom: 12 }} onClick={() => setKeywordModal(true)}>
                  + Thêm từ khóa
                </Button>
                <Table
                  dataSource={keywords as Array<{ id: number; keyword: string; category: string | null; created_at: string }>}
                  rowKey="id"
                  size="small"
                  columns={[
                    { title: 'Từ khóa', dataIndex: 'keyword', render: (k) => <Tag color="blue">{k}</Tag> },
                    { title: 'Danh mục', dataIndex: 'category', render: (c) => c ? <Tag>{c}</Tag> : '—' },
                    {
                      title: '',
                      render: (_, r: { id: number }) => (
                        <Popconfirm title="Xóa từ khóa này?" onConfirm={() => deleteKeyword.mutate(r.id)}>
                          <Button size="small" danger>Xóa</Button>
                        </Popconfirm>
                      ),
                    },
                  ]}
                />
                <Modal title="Thêm từ khóa chuẩn" open={keywordModal} onCancel={() => setKeywordModal(false)} onOk={() => kwForm.submit()}>
                  <Form form={kwForm} layout="vertical" onFinish={(v) => createKeyword.mutate(v)}>
                    <Form.Item name="keyword" label="Từ khóa" rules={[{ required: true }]}>
                      <Input placeholder="VD: React, Python, AWS..." />
                    </Form.Item>
                    <Form.Item name="category" label="Danh mục">
                      <Input placeholder="VD: Frontend, Backend, DevOps..." />
                    </Form.Item>
                  </Form>
                </Modal>
              </>
            ),
          },
        ]}
      />
    </div>
  )
}
