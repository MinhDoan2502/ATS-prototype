import { Card, Form, Input, Select, Button, Tag, Typography, Alert, Space, Spin, message, Row, Col } from 'antd'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { cvApi, positionsApi } from '../../api'

interface ConfirmResponse {
  duplicate?: boolean
  existing_candidate_name?: string
  candidate_id?: number
}

interface ParsedData {
  raw_text?: string
  error?: string
  full_name?: string
  email?: string
  phone?: string
  address?: string
  skills?: string[]
  education?: Array<{ description: string }>
  experience?: Array<{ description: string }>
}

export default function ParseReviewPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [form] = Form.useForm()

  const { data: cv, isLoading } = useQuery({
    queryKey: ['cv', id],
    queryFn: () => cvApi.get(Number(id)).then((r) => r.data),
  })

  useEffect(() => {
    if (cv?.parsed_data) {
      const d = cv.parsed_data as ParsedData
      form.setFieldsValue({
        full_name: d.full_name ?? '',
        email: d.email ?? '',
        phone: d.phone ?? '',
        address: d.address ?? '',
        skills: Array.isArray(d.skills) ? d.skills.join(', ') : '',
      })
    }
  }, [cv, form])

  const { data: positions = [] } = useQuery({
    queryKey: ['positions'],
    queryFn: () => positionsApi.list().then((r) => r.data),
  })

  const confirmMutation = useMutation({
    mutationFn: (values: Record<string, unknown>) => {
      const parsed = cv?.parsed_data as ParsedData | null
      const payload = {
        ...values,
        skills: typeof values.skills === 'string'
          ? (values.skills as string).split(',').map((s) => s.trim()).filter(Boolean)
          : values.skills ?? [],
        education: parsed?.education ?? [],
        experience: parsed?.experience ?? [],
      }
      return cvApi.confirm(Number(id), payload)
    },
    onSuccess: (res) => {
      const data = res.data as ConfirmResponse
      if (data.duplicate) {
        message.warning(`Trùng email! Ứng viên hiện có: ${data.existing_candidate_name ?? ''}`)
        return
      }
      message.success('Tạo hồ sơ ứng viên thành công!')
      navigate(`/candidates/${data.candidate_id}`)
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      message.error(msg || 'Xác nhận thất bại')
    },
  })

  if (isLoading || !cv) return <div style={{ textAlign: 'center', paddingTop: 80 }}><Spin size="large" /></div>

  const parsedData = cv.parsed_data as ParsedData | null
  const rawText = parsedData?.raw_text
  const parseError = parsedData?.error

  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 16 }}>Xem xét kết quả Parse CV</Typography.Title>
      <Typography.Text type="secondary">File: <strong>{cv.original_filename}</strong></Typography.Text>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card title="Thông tin đã trích xuất — Vui lòng kiểm tra và điều chỉnh">
            <Form form={form} layout="vertical" onFinish={(v) => confirmMutation.mutate(v as Record<string, unknown>)}>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="full_name" label="Họ và tên">
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="email" label="Email" rules={[{ type: 'email' }]}>
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="phone" label="Số điện thoại">
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="date_of_birth" label="Ngày sinh">
                    <Input placeholder="VD: 01/01/1995" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="address" label="Địa chỉ">
                <Input />
              </Form.Item>
              <Form.Item name="skills" label="Kỹ năng (cách nhau bằng dấu phẩy)">
                <Input.TextArea rows={2} placeholder="React, TypeScript, Node.js..." />
              </Form.Item>
              <Form.Item name="position_id" label="Vị trí ứng tuyển">
                <Select allowClear options={positions.map((p) => ({ value: p.id, label: p.title }))} placeholder="Chọn vị trí" />
              </Form.Item>
              <Space>
                <Button type="primary" htmlType="submit" loading={confirmMutation.isPending}>Xác nhận & Tạo hồ sơ</Button>
                <Button onClick={() => navigate('/cv/upload')}>Hủy</Button>
              </Space>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          {rawText && (
            <Card title="Nội dung thô (raw text)" size="small">
              <Typography.Text style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>
                {rawText.slice(0, 1500)}{rawText.length > 1500 ? '\n...(truncated)' : ''}
              </Typography.Text>
            </Card>
          )}
          {parseError && <Alert type="error" message="Parse thất bại" description={parseError} showIcon />}
          {parsedData?.experience && parsedData.experience.length > 0 && (
            <Card title="Kinh nghiệm trích xuất" size="small" style={{ marginTop: 8 }}>
              {parsedData.experience.map((e, i) => <Tag key={i} style={{ marginBottom: 4 }}>{e.description}</Tag>)}
            </Card>
          )}
        </Col>
      </Row>
    </div>
  )
}
