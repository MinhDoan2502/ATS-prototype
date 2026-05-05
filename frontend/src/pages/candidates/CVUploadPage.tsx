import { Upload, Button, Select, Card, Typography, Table, Tag, Space, Progress, message } from 'antd'
import { InboxOutlined, EyeOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cvApi, positionsApi } from '../../api'
import type { CVFile } from '../../types'
import dayjs from 'dayjs'

const { Dragger } = Upload

export default function CVUploadPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [positionId, setPositionId] = useState<number | undefined>()
  const [uploading, setUploading] = useState(false)
  const [bulkMode, setBulkMode] = useState(false)

  const { data: positions = [] } = useQuery({
    queryKey: ['positions'],
    queryFn: () => positionsApi.list().then((r) => r.data),
  })

  const { data: pending = [], isLoading } = useQuery({
    queryKey: ['cv-pending'],
    queryFn: () => cvApi.getPending().then((r) => r.data),
    refetchInterval: 3000,
  })

  const uploadSingle = useMutation({
    mutationFn: (file: File) => cvApi.upload(file, positionId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cv-pending'] })
      message.success('Upload thành công! Đang parse CV...')
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      message.error(msg || 'Upload thất bại')
    },
  })

  const statusColorMap: Record<string, string> = {
    pending: 'default', processing: 'processing', completed: 'warning', failed: 'error', confirmed: 'success',
  }
  const statusLabelMap: Record<string, string> = {
    pending: 'Chờ xử lý', processing: 'Đang parse', completed: 'Hoàn thành', failed: 'Lỗi', confirmed: 'Đã xác nhận',
  }

  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 16 }}>Upload CV Ứng viên</Typography.Title>

      <Card style={{ marginBottom: 16 }}>
        <Space style={{ marginBottom: 12 }}>
          <Select
            style={{ width: 280 }}
            placeholder="Chọn vị trí tuyển dụng"
            allowClear
            options={positions.filter((p) => p.status === 'open').map((p) => ({ value: p.id, label: p.title }))}
            onChange={setPositionId}
          />
          <Button type={bulkMode ? 'primary' : 'default'} onClick={() => setBulkMode(!bulkMode)}>
            {bulkMode ? 'Chế độ hàng loạt (ON)' : 'Upload hàng loạt'}
          </Button>
        </Space>

        <Dragger
          multiple={bulkMode}
          accept=".pdf,.doc,.docx"
          showUploadList={false}
          beforeUpload={async (file, fileList) => {
            if (bulkMode && fileList.length > 10) {
              message.error('Tối đa 10 file mỗi lần upload')
              return Upload.LIST_IGNORE
            }
            if (!bulkMode) {
              setUploading(true)
              try {
                await uploadSingle.mutateAsync(file)
              } finally {
                setUploading(false)
              }
            } else {
              if (file === fileList[fileList.length - 1]) {
                setUploading(true)
                try {
                  await cvApi.uploadBulk(fileList, positionId)
                  qc.invalidateQueries({ queryKey: ['cv-pending'] })
                  message.success(`Đã upload ${fileList.length} file`)
                } catch {
                  message.error('Upload thất bại')
                } finally {
                  setUploading(false)
                }
              }
            }
            return Upload.LIST_IGNORE
          }}
        >
          <p className="ant-upload-drag-icon"><InboxOutlined /></p>
          <p className="ant-upload-text">Kéo thả hoặc nhấn để chọn file CV</p>
          <p className="ant-upload-hint">Hỗ trợ: .PDF, .DOC, .DOCX · Tối đa 5MB/file{bulkMode ? ' · Tối đa 10 file' : ''}</p>
        </Dragger>

        {uploading && <Progress percent={100} status="active" style={{ marginTop: 12 }} />}
      </Card>

      <Card title={`CV chờ xác nhận (${pending.length})`}>
        <Table
          dataSource={pending}
          rowKey="id"
          loading={isLoading}
          size="small"
          columns={[
            { title: 'Tên file', dataIndex: 'original_filename' },
            {
              title: 'Trạng thái parse', dataIndex: 'parse_status', width: 140,
              render: (s: string) => <Tag color={statusColorMap[s]}>{statusLabelMap[s]}</Tag>,
            },
            {
              title: 'Kết quả parse', dataIndex: 'parsed_data', width: 200,
              render: (d: Record<string, unknown> | null) => d
                ? <Typography.Text type="secondary">{String(d.full_name || d.email || '—')}</Typography.Text>
                : '—',
            },
            { title: 'Upload lúc', dataIndex: 'created_at', width: 130, render: (d) => dayjs(d).format('DD/MM HH:mm') },
            {
              title: '', width: 100,
              render: (_, record: CVFile) => record.parse_status === 'completed' && (
                <Button size="small" icon={<EyeOutlined />} type="primary" ghost
                  onClick={() => navigate(`/cv/review/${record.id}`)}>
                  Xem xét
                </Button>
              ),
            },
          ]}
        />
      </Card>
    </div>
  )
}
