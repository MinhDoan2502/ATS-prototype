import { Card, Form, InputNumber, Input, Select, Button, Typography, Alert, Spin, message } from 'antd'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { interviewsApi } from '../../api'

export default function EvaluationPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [form] = Form.useForm()

  const { data: interview, isLoading } = useQuery({
    queryKey: ['interview', id],
    queryFn: () => interviewsApi.get(Number(id)).then((r) => r.data),
  })

  const submitMutation = useMutation({
    mutationFn: (values: Record<string, unknown>) =>
      interviewsApi.submitEvaluation(Number(id), values as Parameters<typeof interviewsApi.submitEvaluation>[1]),
    onSuccess: () => {
      message.success('Đã submit đánh giá thành công!')
      navigate('/interviews')
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      message.error(msg || 'Submit thất bại')
    },
  })

  if (isLoading) return <div style={{ textAlign: 'center', paddingTop: 80 }}><Spin size="large" /></div>
  if (interview?.is_submitted) {
    return (
      <div style={{ maxWidth: 600, margin: '80px auto' }}>
        <Alert type="info" message="Đánh giá này đã được submit" showIcon />
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <Typography.Title level={3} style={{ marginBottom: 4 }}>Đánh giá Phỏng vấn</Typography.Title>
      <Typography.Text type="secondary">
        Ứng viên: <strong>{interview?.candidate?.full_name}</strong> · Loại: {interview?.interview_type}
      </Typography.Text>

      <Card style={{ marginTop: 16 }}>
        <Form form={form} layout="vertical" onFinish={(v) => submitMutation.mutate(v)}>
          <Form.Item name="technical_score" label="Điểm kỹ thuật (0–10)">
            <InputNumber min={0} max={10} step={0.5} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="soft_skill_score" label="Điểm kỹ năng mềm (0–10)">
            <InputNumber min={0} max={10} step={0.5} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="score" label="Điểm tổng (0–10)">
            <InputNumber min={0} max={10} step={0.5} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="strengths" label="Điểm mạnh">
            <Input.TextArea rows={2} placeholder="Kỹ năng kỹ thuật tốt, tư duy giải quyết vấn đề..." />
          </Form.Item>
          <Form.Item name="weaknesses" label="Điểm cần cải thiện">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="notes" label="Ghi chú chi tiết">
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="result" label="Kết quả đánh giá" rules={[{ required: true, message: 'Vui lòng chọn kết quả' }]}>
            <Select
              options={[
                { value: 'pass', label: '✅ Đạt' },
                { value: 'fail', label: '❌ Không đạt' },
                { value: 'review', label: '🔍 Cần xem xét thêm' },
              ]}
              size="large"
              placeholder="Chọn kết quả"
            />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block size="large" loading={submitMutation.isPending}>
              Submit Đánh giá
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
