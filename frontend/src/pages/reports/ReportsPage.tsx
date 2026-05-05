import { Row, Col, Card, Statistic, Table, Tag, Typography, Select, Spin } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { dashboardApi } from '../../api'
import type { PipelineStatus } from '../../types'
import { PIPELINE_STATUS_LABELS, PIPELINE_STATUS_COLORS } from '../../types'
import dayjs from 'dayjs'

export default function ReportsPage() {
  const [days, setDays] = useState(30)

  const { data: kpi, isLoading: loadingKpi } = useQuery({
    queryKey: ['kpi'],
    queryFn: () => dashboardApi.kpi().then((r) => r.data),
  })

  const { data: timeline, isLoading: loadingTimeline } = useQuery({
    queryKey: ['timeline', days],
    queryFn: () => dashboardApi.timeline(days).then((r) => r.data),
  })

  const { data: overview } = useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: () => dashboardApi.overview().then((r) => r.data),
  })

  if (loadingKpi) return <div style={{ textAlign: 'center', paddingTop: 80 }}><Spin size="large" /></div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>Báo cáo & KPI Tuyển dụng</Typography.Title>
        <Select
          value={days}
          onChange={setDays}
          options={[
            { value: 7, label: '7 ngày qua' },
            { value: 30, label: '30 ngày qua' },
            { value: 60, label: '60 ngày qua' },
            { value: 90, label: '90 ngày qua' },
          ]}
          style={{ width: 150 }}
        />
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={12} sm={6}><Card><Statistic title="Tổng ứng viên" value={kpi?.total_candidates} valueStyle={{ color: '#1677ff' }} /></Card></Col>
        <Col xs={12} sm={6}><Card><Statistic title="Đã tuyển" value={kpi?.total_hired} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col xs={12} sm={6}><Card><Statistic title="Tỷ lệ tuyển dụng" value={kpi?.hire_rate} suffix="%" precision={1} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col xs={12} sm={6}><Card><Statistic title="Tỷ lệ đạt PV" value={kpi?.interview_pass_rate} suffix="%" precision={1} valueStyle={{ color: '#1677ff' }} /></Card></Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Card title="Ứng viên mới theo ngày" loading={loadingTimeline}>
            <Table
              dataSource={(timeline as { new_candidates_by_day?: Array<{ date: string; count: number }> })?.new_candidates_by_day || []}
              rowKey="date"
              size="small"
              pagination={{ pageSize: 7, size: 'small' }}
              columns={[
                { title: 'Ngày', dataIndex: 'date', render: (d) => dayjs(d).format('DD/MM/YYYY') },
                { title: 'Ứng viên mới', dataIndex: 'count', align: 'right' },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Tuyển dụng thành công theo ngày" loading={loadingTimeline}>
            <Table
              dataSource={(timeline as { hired_by_day?: Array<{ date: string; count: number }> })?.hired_by_day || []}
              rowKey="date"
              size="small"
              pagination={{ pageSize: 7, size: 'small' }}
              columns={[
                { title: 'Ngày', dataIndex: 'date', render: (d) => dayjs(d).format('DD/MM/YYYY') },
                { title: 'Đã tuyển', dataIndex: 'count', align: 'right' },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24}>
          <Card title="Phân bổ theo Trạng thái Pipeline">
            <Table
              dataSource={overview?.by_status}
              rowKey="status"
              pagination={false}
              columns={[
                { title: 'Trạng thái', dataIndex: 'status', render: (s: PipelineStatus) => <Tag color={PIPELINE_STATUS_COLORS[s]}>{PIPELINE_STATUS_LABELS[s]}</Tag> },
                { title: 'Số ứng viên', dataIndex: 'count', align: 'right' },
                {
                  title: 'Tỷ lệ', dataIndex: 'count', align: 'right',
                  render: (c: number) => `${Math.round((c / (kpi?.total_candidates || 1)) * 100)}%`,
                },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
