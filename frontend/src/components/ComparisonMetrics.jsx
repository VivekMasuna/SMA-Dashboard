import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Select, Alert, Space } from 'antd';
import { RiseOutlined, FallOutlined, MinusOutlined } from '@ant-design/icons';
import { analyticsAPI } from '../services/api';

const { Option } = Select;

const ComparisonMetrics = () => {
    const [comparisonData, setComparisonData] = useState({});
    const [period, setPeriod] = useState('week');
    const [metric, setMetric] = useState('posts');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchComparison();
    }, [period, metric]);

    const fetchComparison = async () => {
        try {
            setLoading(true);
            const response = await analyticsAPI.getComparisonAnalytics(period, metric);
            setComparisonData(response.data);
        } catch (err) {
            console.error('Error fetching comparison data:', err);
        } finally {
            setLoading(false);
        }
    };

    const getTrendIcon = () => {
        if (comparisonData.trend === 'up') {
            return <RiseOutlined style={{ color: '#52c41a' }} />;
        } else if (comparisonData.trend === 'down') {
            return <FallOutlined style={{ color: '#ff4d4f' }} />;
        }
        return <MinusOutlined style={{ color: '#999' }} />;
    };

    const getTrendColor = () => {
        if (comparisonData.trend === 'up') return '#52c41a';
        if (comparisonData.trend === 'down') return '#ff4d4f';
        return '#999';
    };

    const formatMetricName = (name) => {
        return name.charAt(0).toUpperCase() + name.slice(1);
    };

    return (
        <Card
            className="chart-card"
            title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="gradient-text">Comparison Analytics</span>
                    <Space>
                        <Select
                            value={period}
                            onChange={setPeriod}
                            style={{ width: 100 }}
                            size="small"
                        >
                            <Option value="week">Week</Option>
                            <Option value="month">Month</Option>
                        </Select>
                        <Select
                            value={metric}
                            onChange={setMetric}
                            style={{ width: 120 }}
                            size="small"
                        >
                            <Option value="posts">Posts</Option>
                            <Option value="users">Users</Option>
                            <Option value="engagement">Engagement</Option>
                        </Select>
                    </Space>
                </div>
            }
            loading={loading}
        >
            <Row gutter={16}>
                <Col span={8}>
                    <Statistic
                        title={`Current ${formatMetricName(period)}`}
                        value={comparisonData.current || 0}
                        valueStyle={{ color: '#333' }}
                    />
                </Col>
                <Col span={8}>
                    <Statistic
                        title={`Previous ${formatMetricName(period)}`}
                        value={comparisonData.previous || 0}
                        valueStyle={{ color: '#999' }}
                    />
                </Col>
                <Col span={8}>
                    <Statistic
                        title="Change"
                        value={comparisonData.change || 0}
                        precision={1}
                        suffix="%"
                        prefix={getTrendIcon()}
                        valueStyle={{ 
                            color: getTrendColor(),
                            fontSize: '24px',
                            fontWeight: 600
                        }}
                    />
                    {comparisonData.changeAbsolute !== undefined && (
                        <div style={{ 
                            marginTop: '8px', 
                            fontSize: '12px', 
                            color: '#666' 
                        }}>
                            {comparisonData.changeAbsolute > 0 ? '+' : ''}
                            {comparisonData.changeAbsolute} {formatMetricName(metric)}
                        </div>
                    )}
                </Col>
            </Row>
        </Card>
    );
};

export default ComparisonMetrics;

