import { Table, Tag, Button, Typography, Space, Avatar } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { interviewsApi } from '../../api'
import type { InterviewResult } from '../../types'
import { INTERVIEW_RESULT_LABELS } from '../../types'
import { useAuthStore } from '../../store/auth'
import dayjs from 'dayjs'

export default function InterviewsPage() {
  const navigate = useNavigate()
  const { user: me } = useAuthStore()

  const { data: interviews = [], isLoading } = useQuery({
    queryKey: ['interviews'],
    queryFn: () => interviewsApi.list().then((r) => r.data),
  })

  const resultColorMap: Record<InterviewResult, string> = { pass: 'success', fail: 'error', review: 'warning' }

  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 16 }}>Quản lý Phỏng vấn</Typography.Title>

      <Table
        dataSource={interviews}
        rowKey="id"
        loading={isLoading}
        columns={[
          {
            title: 'Ứng viên',
            render: (_, record) => (
              <Space>
                <Avatar icon={<UserOutlined />} size="small" />
                <span>{record.candidate?.full_name || record.candidate?.email || `#${record.candidate_id}`}</span>
              </Space>
            ),
          },
          { title: 'Loại phỏng vấn', dataIndex: 'interview_type' },
          {
            title: 'Interviewer',
            render: (_, record) => record.interviewer?.full_name,
          },
          {
            title: 'Lịch phỏng vấn',
            render: (_, record) =>
              record.scheduled_date ? dayjs(record.scheduled_date).format('DD/MM/YYYY HH:mm') : '—',
          },
          {
            title: 'Kết quả',
            render: (_, record) =>
              record.result ? (
                <Tag color={resultColorMap[record.result]}>{INTERVIEW_RESULT_LABELS[record.result]}</Tag>
              ) : (
                <Tag color="processing">Chờ đánh giá</Tag>
              ),
          },
          {
            title: 'Thao tác',
            render: (_, record) => (
              <Space>
                {!record.is_submitted && record.interviewer_id === me?.id && (
                  <Button type="primary" size="small" onClick={() => navigate(`/interviews/${record.id}/evaluate`)}>
                    Đánh giá
                  </Button>
                )}
                <Button size="small" onClick={() => navigate(`/candidates/${record.candidate_id}`)}>
                  Xem hồ sơ
                </Button>
              </Space>
            ),
          },
        ]}
      />
    </div>
  )
}
