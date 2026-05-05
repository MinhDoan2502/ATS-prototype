import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Avatar, Dropdown, Typography, Space, Badge } from 'antd'
import {
  DashboardOutlined, TeamOutlined, FileTextOutlined, ApartmentOutlined,
  BarChartOutlined, UserOutlined, SafetyOutlined, SettingOutlined,
  LogoutOutlined, UploadOutlined, UnorderedListOutlined, CalendarOutlined,
} from '@ant-design/icons'
import { useAuthStore } from '../../store/auth'
import { authApi } from '../../api'
import type { UserRole } from '../../types'
import { ROLE_LABELS } from '../../types'

const { Sider, Content, Header } = Layout

const MENU_ITEMS = [
  { key: '/dashboard', label: 'Dashboard', icon: <DashboardOutlined />, roles: ['hr_manager', 'admin', 'senior_management'] },
  { key: '/positions', label: 'Vị trí tuyển dụng', icon: <ApartmentOutlined />, roles: ['hr_recruiter', 'hr_manager', 'admin', 'senior_management'] },
  { key: '/candidates', label: 'Danh sách ứng viên', icon: <TeamOutlined />, roles: ['hr_recruiter', 'hr_manager', 'admin', 'senior_management'] },
  { key: '/cv/upload', label: 'Upload CV', icon: <UploadOutlined />, roles: ['hr_recruiter', 'hr_manager'] },
  { key: '/pipeline', label: 'Kanban Pipeline', icon: <UnorderedListOutlined />, roles: ['hr_recruiter', 'hr_manager', 'admin'] },
  { key: '/interviews', label: 'Phỏng vấn', icon: <CalendarOutlined />, roles: ['hr_manager', 'admin', 'interviewer'] },
  { key: '/reports', label: 'Báo cáo & KPI', icon: <BarChartOutlined />, roles: ['hr_manager', 'admin', 'senior_management'] },
  { key: '/admin/users', label: 'Quản lý người dùng', icon: <UserOutlined />, roles: ['admin'] },
  { key: '/audit', label: 'Audit Log', icon: <SafetyOutlined />, roles: ['admin', 'it_admin'] },
  { key: '/system', label: 'Cấu hình hệ thống', icon: <SettingOutlined />, roles: ['it_admin', 'admin'] },
]

export default function AppLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, clearAuth } = useAuthStore()

  const handleLogout = async () => {
    try { await authApi.logout() } catch { /* ignore */ }
    clearAuth()
    navigate('/login')
  }

  const visibleItems = MENU_ITEMS.filter(
    (item) => !user || item.roles.includes(user.role as UserRole)
  )

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={220} theme="dark" style={{ position: 'fixed', height: '100vh', left: 0, top: 0, zIndex: 100, overflow: 'auto' }}>
        <div style={{ padding: '16px', textAlign: 'center', borderBottom: '1px solid #303030' }}>
          <Typography.Text strong style={{ color: '#fff', fontSize: 16 }}>
            👥 ATS System
          </Typography.Text>
          <br />
          <Typography.Text style={{ color: '#8c8c8c', fontSize: 11 }}>Demo MVP</Typography.Text>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={visibleItems.map((item) => ({
            key: item.key,
            icon: item.icon,
            label: item.label,
            onClick: () => navigate(item.key),
          }))}
          style={{ marginTop: 8 }}
        />
      </Sider>

      <Layout style={{ marginLeft: 220 }}>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', boxShadow: '0 1px 4px rgba(0,0,0,.1)', position: 'sticky', top: 0, zIndex: 99 }}>
          <Dropdown
            menu={{
              items: [
                { key: 'profile', label: `${user?.full_name}`, disabled: true },
                { key: 'role', label: <Badge color="blue" text={ROLE_LABELS[user?.role as UserRole] || ''} />, disabled: true },
                { type: 'divider' },
                { key: 'logout', label: 'Đăng xuất', icon: <LogoutOutlined />, danger: true, onClick: handleLogout },
              ],
            }}
          >
            <Space style={{ cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} style={{ background: '#1677ff' }} />
              <Typography.Text>{user?.full_name}</Typography.Text>
            </Space>
          </Dropdown>
        </Header>

        <Content style={{ padding: '24px', minHeight: 'calc(100vh - 64px)' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
