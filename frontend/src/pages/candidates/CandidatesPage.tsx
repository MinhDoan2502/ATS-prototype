import { Table, Input, Select, Button, Tag, Space, Typography, Tooltip, Row, Col } from 'antd'
import { SearchOutlined, EyeOutlined, DeleteOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { candidatesApi, positionsApi } from '../../api'
import type { PipelineStatus } from '../../types'
import { PIPELINE_STATUS_LABELS, PIPELINE_STATUS_COLORS } from '../../types'
import dayjs from 'dayjs'

const STATUS_OPTIONS = Object.entries(PIPELINE_STATUS_LABELS).map(([v, l]) => ({ value: v, label: l }))

export default function CandidatesPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<PipelineStatus | undefined>()
  const [positionId, setPositionId] = useState<number | undefined>()

  const { data: candidates = [], isLoading } = useQuery({
    queryKey: ['candidates', q, status, positionId],
    queryFn: () => candidatesApi.list({ q: q || undefined, status, position_id: positionId }).then((r) => r.data),
  })

  const { data: positions = [] } = useQuery({
    queryKey: ['positions'],
    queryFn: () => positionsApi.list().then((r) => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => candidatesApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['candidates'] }),
  })

  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 16 }}>Danh sách Ứng viên</Typography.Title>

      <Row gutter={[8, 8]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={10}>
          <Input
            prefix={<SearchOutlined />}
            placeholder="Tìm theo tên, email, SĐT..."
            allowClear
            onChange={(e) => setQ(e.target.value)}
          />
        </Col>
        <Col xs={12} sm={7}>
          <Select
            style={{ width: '100%' }}
            placeholder="Lọc trạng thái"
            allowClear
            options={STATUS_OPTIONS}
            onChange={(v) => setStatus(v)}
          />
        </Col>
        <Col xs={12} sm={7}>
          <Select
            style={{ width: '100%' }}
            placeholder="Lọc vị trí"
            allowClear
            options={positions.map((p) => ({ value: p.id, label: p.title }))}
            onChange={(v) => setPositionId(v)}
          />
        </Col>
      </Row>

      <Table
        dataSource={candidates}
        rowKey="id"
        loading={isLoading}
        size="middle"
        columns={[
          { title: 'Họ tên', dataIndex: 'full_name', render: (n, r) => <a onClick={() => navigate(`/candidates/${r.id}`)}>{n || '(Chưa cập nhật)'}</a> },
          { title: 'Email', dataIndex: 'email' },
          { title: 'SĐT', dataIndex: 'phone' },
          {
            title: 'Trạng thái', dataIndex: 'pipeline_status', width: 120,
            render: (s: PipelineStatus) => <Tag color={PIPELINE_STATUS_COLORS[s]}>{PIPELINE_STATUS_LABELS[s]}</Tag>,
          },
          {
            title: 'Kỹ năng', dataIndex: 'skills', width: 200,
            render: (skills: string[]) => (
              <Space size={4} wrap>
                {skills.slice(0, 3).map((s) => <Tag key={s}>{s}</Tag>)}
                {skills.length > 3 && <Tag>+{skills.length - 3}</Tag>}
              </Space>
            ),
          },
          { title: 'Ngày tạo', dataIndex: 'created_at', width: 110, render: (d) => dayjs(d).format('DD/MM/YYYY') },
          {
            title: '', width: 90,
            render: (_, record) => (
              <Space>
                <Tooltip title="Xem chi tiết">
                  <Button size="small" icon={<EyeOutlined />} onClick={() => navigate(`/candidates/${record.id}`)} />
                </Tooltip>
                <Tooltip title="Ẩn hồ sơ">
                  <Button size="small" icon={<DeleteOutlined />} danger onClick={() => deleteMutation.mutate(record.id)} />
                </Tooltip>
              </Space>
            ),
          },
        ]}
      />
    </div>
  )
}
