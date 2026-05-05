import { Row, Col, Card, Statistic, Tag, Table, Typography, Spin } from 'antd'
import { TeamOutlined, CheckCircleOutlined, CloseCircleOutlined, ApartmentOutlined, CalendarOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { dashboardApi } from '../../api'
import { PIPELINE_STATUS_LABELS, PIPELINE_STATUS_COLORS, type PipelineStatus } from '../../types'

export default function DashboardPage() {
  const { data: overview, isLoading: loadingOverview } = useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: () => dashboardApi.overview().then((r) => r.data),
  })
  const { data: kpi, isLoading: loadingKpi } = useQuery({
    queryKey: ['dashboard-kpi'],
    queryFn: () => dashboardApi.kpi().then((r) => r.data),
  })

  if (loadingOverview || loadingKpi) return <div style={{ textAlign: 'center', paddingTop: 80 }}><Spin size="large" /></div>

  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 24 }}>Dashboard Tổng Quan</Typography.Title>

      <Row gutter={[16, 16]}>
        <Col xs={12} sm={6}>
          <Card><Statistic title="Tổng ứng viên" value={overview?.total_candidates} prefix={<TeamOutlined />} valueStyle={{ color: '#1677ff' }} /></Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card><Statistic title="Đã tuyển dụng" value={overview?.total_hired} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} /></Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card><Statistic title="Vị trí đang tuyển" value={overview?.open_positions} prefix={<ApartmentOutlined />} valueStyle={{ color: '#faad14' }} /></Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card><Statistic title="Chờ phỏng vấn" value={overview?.pending_interviews} prefix={<CalendarOutlined />} valueStyle={{ color: '#722ed1' }} /></Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={12} sm={6}>
          <Card><Statistic title="Tỷ lệ tuyển dụng" value={kpi?.hire_rate} suffix="%" precision={1} valueStyle={{ color: '#52c41a' }} /></Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card><Statistic title="Tỷ lệ đạt phỏng vấn" value={kpi?.interview_pass_rate} suffix="%" precision={1} valueStyle={{ color: '#1677ff' }} /></Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card><Statistic title="CV → Phỏng vấn" value={kpi?.cv_to_interview_rate} suffix="%" precision={1} valueStyle={{ color: '#722ed1' }} /></Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card><Statistic title="Từ chối" value={overview?.total_rejected} prefix={<CloseCircleOutlined />} valueStyle={{ color: '#ff4d4f' }} /></Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Card title="Phân bổ theo trạng thái Pipeline">
            <Table
              dataSource={overview?.by_status}
              rowKey="status"
              pagination={false}
              size="small"
              columns={[
                {
                  title: 'Trạng thái',
                  dataIndex: 'status',
                  render: (s: PipelineStatus) => (
                    <Tag color={PIPELINE_STATUS_COLORS[s]}>{PIPELINE_STATUS_LABELS[s]}</Tag>
                  ),
                },
                { title: 'Số lượng', dataIndex: 'count', align: 'right' },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Ứng viên theo Vị trí">
            <Table
              dataSource={overview?.by_position}
              rowKey="position"
              pagination={false}
              size="small"
              columns={[
                { title: 'Vị trí', dataIndex: 'position' },
                { title: 'Ứng viên', dataIndex: 'count', align: 'right' },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
