import React from 'react';
import { Layout, Typography, Space, Menu } from 'antd';
import { DashboardOutlined, BarChartOutlined, FileTextOutlined, LineChartOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

const { Header: AntHeader } = Layout;
const { Title } = Typography;

const Header = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = [
        {
            key: '/dashboard',
            icon: <DashboardOutlined />,
            label: 'Dashboard',
        },
        {
            key: '/posts',
            icon: <FileTextOutlined />,
            label: 'Posts',
        },
        {
            key: '/analytics',
            icon: <LineChartOutlined />,
            label: 'Advanced Analytics',
        },
    ];

    const handleMenuClick = ({ key }) => {
        navigate(key);
    };

    return (
        <AntHeader 
            style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: '0',
                display: 'flex',
                alignItems: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                position: 'sticky',
                top: 0,
                zIndex: 1000
            }}
        >
            <div style={{ 
                padding: '0 24px', 
                width: '100%', 
                display: 'flex', 
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <Space size="large">
                    <DashboardOutlined style={{ fontSize: '28px', color: '#fff' }} />
                    <Title 
                        level={3} 
                        style={{ 
                            margin: 0, 
                            color: '#fff',
                            fontWeight: 600,
                            letterSpacing: '0.5px',
                            cursor: 'pointer'
                        }}
                        onClick={() => navigate('/dashboard')}
                    >
                        SMA Dashboard
                    </Title>
                </Space>
                
                <Menu
                    theme="dark"
                    mode="horizontal"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onClick={handleMenuClick}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        flex: 1,
                        justifyContent: 'center',
                        minWidth: 400
                    }}
                />
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BarChartOutlined style={{ fontSize: '20px', color: '#fff', opacity: 0.9 }} />
                    <span style={{ color: '#fff', fontSize: '14px', opacity: 0.9 }}>Social Media Analytics</span>
                </div>
            </div>
        </AntHeader>
    );
};

export default Header;

