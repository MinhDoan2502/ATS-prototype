import {
  Card, Row, Col, Tag, Button, Select, Typography, Space, Divider,
  Timeline, Input, List, Avatar, Tabs, Form, Spin, message, Descriptions,
} from 'antd'
import { ArrowLeftOutlined, UserOutlined, SendOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { candidatesApi, interviewsApi, usersApi } from '../../api'
import type { PipelineStatus, InterviewResult } from '../../types'
import {
  PIPELINE_STATUS_LABELS, PIPELINE_STATUS_COLORS,
  INTERVIEW_RESULT_LABELS, ROLE_LABELS
} from '../../types'
import { useAuthStore } from '../../store/auth'
import dayjs from 'dayjs'

const STATUS_OPTIONS = Object.entries(PIPELINE_STATUS_LABELS).map(([v, l]) => ({
  value: v as PipelineStatus,
  label: l,
}))

export default function CandidateDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { user: me, isRole } = useAuthStore()
  const [noteText, setNoteText] = useState('')
  const [feedbackText, setFeedbackText] = useState('')
  const [assignInterviewerModal, setAssignModal] = useState(false)
  const [selectedInterviewer, setSelectedInterviewer] = useState<number | undefined>()
  const [interviewType, setInterviewType] = useState('Phỏng vấn kỹ thuật')

  const candidateId = Number(id)

  const { data: candidate, isLoading } = useQuery({
    queryKey: ['candidate', candidateId],
    queryFn: () => candidatesApi.get(candidateId).then((r) => r.data),
  })

  const { data: history = [] } = useQuery({
    queryKey: ['candidate-history', candidateId],
    queryFn: () => candidatesApi.getHistory(candidateId).then((r) => r.data),
  })

  const { data: notes = [] } = useQuery({
    queryKey: ['candidate-notes', candidateId],
    queryFn: () => candidatesApi.getNotes(candidateId).then((r) => r.data),
  })

  const { data: interviews = [] } = useQuery({
    queryKey: ['interviews'],
    queryFn: () => interviewsApi.list().then((r) => r.data),
    select: (data) => data.filter((iv) => iv.candidate_id === candidateId),
  })

  const { data: interviewers = [] } = useQuery({
    queryKey: ['interviewers'],
    queryFn: () => usersApi.listInterviewers().then((r) => r.data),
    enabled: isRole('hr_manager', 'admin'),
  })

  const pipelineMutation = useMutation({
    mutationFn: (status: PipelineStatus) => candidatesApi.updatePipeline(candidateId, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['candidate', candidateId] })
      qc.invalidateQueries({ queryKey: ['candidate-history', candidateId] })
      message.success('Cập nhật trạng thái thành công')
    },
  })

  const noteMutation = useMutation({
    mutationFn: (content: string) => candidatesApi.addNote(candidateId, content),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['candidate-notes', candidateId] })
      setNoteText('')
    },
  })

  const feedbackMutation = useMutation({
    mutationFn: (text: string) => candidatesApi.addFeedback(candidateId, text),
    onSuccess: () => { setFeedbackText(''); message.success('Đã lưu feedback') },
  })

  const assignMutation = useMutation({
    mutationFn: () => interviewsApi.assign({
      candidate_id: candidateId,
      interviewer_id: selectedInterviewer!,
      interview_type: interviewType,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['interviews'] })
      setAssignModal(false)
      message.success('Đã phân công phỏng vấn')
    },
  })

  if (isLoading || !candidate) return <div style={{ textAlign: 'center', paddingTop: 80 }}><Spin size="large" /></div>

  const resultColorMap: Record<InterviewResult, string> = { pass: 'success', fail: 'error', review: 'warning' }

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} style={{ marginBottom: 16 }} onClick={() => navigate('/candidates')}>
        Quay lại danh sách
      </Button>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title={
              <Space>
                <Avatar icon={<UserOutlined />} size={40} style={{ background: '#1677ff' }} />
                <div>
                  <Typography.Title level={4} style={{ margin: 0 }}>{candidate.full_name || '(Chưa cập nhật)'}</Typography.Title>
                  <Typography.Text type="secondary">{candidate.email}</Typography.Text>
                </div>
              </Space>
            }
            extra={
              <Tag color={PIPELINE_STATUS_COLORS[candidate.pipeline_status]} style={{ fontSize: 14, padding: '4px 12px' }}>
                {PIPELINE_STATUS_LABELS[candidate.pipeline_status]}
              </Tag>
            }
          >
            <Tabs
              items={[
                {
                  key: 'info',
                  label: 'Thông tin',
                  children: (
                    <Descriptions column={2} size="small">
                      <Descriptions.Item label="Email">{candidate.email}</Descriptions.Item>
                      <Descriptions.Item label="SĐT">{candidate.phone || '—'}</Descriptions.Item>
                      <Descriptions.Item label="Địa chỉ" span={2}>{candidate.address || '—'}</Descriptions.Item>
                      <Descriptions.Item label="Kỹ năng" span={2}>
                        <Space wrap>{candidate.skills.map((s) => <Tag key={s} color="blue">{s}</Tag>)}</Space>
                      </Descriptions.Item>
                      <Descriptions.Item label="Tags" span={2}>
                        <Space wrap>{(candidate.tags || []).map((t) => <Tag key={t} color="orange">{t}</Tag>)}</Space>
                      </Descriptions.Item>
                    </Descriptions>
                  ),
                },
                {
                  key: 'experience',
                  label: 'Kinh nghiệm',
                  children: (
                    <>
                      <Typography.Title level={5}>Kinh nghiệm làm việc</Typography.Title>
                      {candidate.experience.map((e, i) => <Typography.Paragraph key={i}>• {e.description}</Typography.Paragraph>)}
                      <Divider />
                      <Typography.Title level={5}>Học vấn</Typography.Title>
                      {candidate.education.map((e, i) => <Typography.Paragraph key={i}>• {e.description}</Typography.Paragraph>)}
                    </>
                  ),
                },
                {
                  key: 'interviews',
                  label: `Phỏng vấn (${interviews.length})`,
                  children: (
                    <>
                      {isRole('hr_manager', 'admin') && (
                        <Button type="primary" style={{ marginBottom: 12 }} onClick={() => setAssignModal(true)}>
                          + Phân công phỏng vấn
                        </Button>
                      )}
                      {assignInterviewerModal && (
                        <Card size="small" style={{ marginBottom: 12, background: '#f6f8fa' }}>
                          <Space direction="vertical" style={{ width: '100%' }}>
                            <Select
                              style={{ width: '100%' }}
                              placeholder="Chọn interviewer"
                              options={interviewers.map((iv) => ({ value: iv.id, label: iv.full_name }))}
                              onChange={setSelectedInterviewer}
                            />
                            <Select
                              style={{ width: '100%' }}
                              value={interviewType}
                              onChange={setInterviewType}
                              options={[
                                { value: 'Phỏng vấn kỹ thuật', label: 'Phỏng vấn kỹ thuật' },
                                { value: 'Phỏng vấn nghiệp vụ', label: 'Phỏng vấn nghiệp vụ' },
                                { value: 'Phỏng vấn HR', label: 'Phỏng vấn HR' },
                              ]}
                            />
                            <Space>
                              <Button type="primary" size="small" onClick={() => assignMutation.mutate()} loading={assignMutation.isPending}>Lưu</Button>
                              <Button size="small" onClick={() => setAssignModal(false)}>Hủy</Button>
                            </Space>
                          </Space>
                        </Card>
                      )}
                      <List
                        dataSource={interviews}
                        renderItem={(iv) => (
                          <List.Item actions={[
                            !iv.is_submitted && iv.interviewer_id === me?.id
                              ? <Button size="small" onClick={() => navigate(`/interviews/${iv.id}/evaluate`)}>Đánh giá</Button>
                              : null
                          ]}>
                            <List.Item.Meta
                              title={<>{iv.interview_type} — <Tag>{iv.interviewer?.full_name}</Tag></>}
                              description={
                                iv.result
                                  ? <Tag color={resultColorMap[iv.result]}>{INTERVIEW_RESULT_LABELS[iv.result]}</Tag>
                                  : <Tag color="processing">Chờ đánh giá</Tag>
                              }
                            />
                          </List.Item>
                        )}
                      />
                    </>
                  ),
                },
                {
                  key: 'notes',
                  label: `Ghi chú (${notes.length})`,
                  children: (
                    <>
                      <Space.Compact style={{ width: '100%', marginBottom: 12 }}>
                        <Input
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          placeholder="Thêm ghi chú nội bộ..."
                          onPressEnter={() => noteText && noteMutation.mutate(noteText)}
                        />
                        <Button type="primary" icon={<SendOutlined />} onClick={() => noteText && noteMutation.mutate(noteText)} />
                      </Space.Compact>
                      <List
                        dataSource={notes}
                        renderItem={(note) => (
                          <List.Item>
                            <List.Item.Meta
                              avatar={<Avatar icon={<UserOutlined />} size="small" />}
                              title={note.created_by_user?.full_name || 'Unknown'}
                              description={<>{note.content}<br /><Typography.Text type="secondary" style={{ fontSize: 11 }}>{dayjs(note.created_at).format('DD/MM/YYYY HH:mm')}</Typography.Text></>}
                            />
                          </List.Item>
                        )}
                      />
                    </>
                  ),
                },
              ]}
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="Cập nhật Pipeline" style={{ marginBottom: 16 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              {STATUS_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  block
                  type={candidate.pipeline_status === opt.value ? 'primary' : 'default'}
                  onClick={() => pipelineMutation.mutate(opt.value)}
                  loading={pipelineMutation.isPending}
                >
                  {opt.label}
                </Button>
              ))}
            </Space>
          </Card>

          {isRole('hr_manager', 'admin') && (
            <Card title="HR Manager Feedback" style={{ marginBottom: 16 }}>
              <Input.TextArea rows={3} value={feedbackText} onChange={(e) => setFeedbackText(e.target.value)} placeholder="Nhận xét..." />
              <Button type="primary" style={{ marginTop: 8 }} block onClick={() => feedbackText && feedbackMutation.mutate(feedbackText)} loading={feedbackMutation.isPending}>
                Lưu feedback
              </Button>
            </Card>
          )}

          <Card title="Lịch sử Pipeline">
            <Timeline
              items={(history as Array<{ from_status: string | null; to_status: string; note: string | null; created_at: string; changed_by: string | null }>).map((h) => ({
                color: h.to_status === 'hired' ? 'green' : h.to_status === 'rejected' ? 'red' : 'blue',
                children: (
                  <>
                    <Tag color={PIPELINE_STATUS_COLORS[h.to_status as PipelineStatus]}>{PIPELINE_STATUS_LABELS[h.to_status as PipelineStatus]}</Tag>
                    {h.note && <Typography.Text type="secondary"> — {h.note}</Typography.Text>}
                    <br />
                    <Typography.Text type="secondary" style={{ fontSize: 11 }}>
                      {h.changed_by} · {dayjs(h.created_at).format('DD/MM HH:mm')}
                    </Typography.Text>
                  </>
                ),
              }))}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
