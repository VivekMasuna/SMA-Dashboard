import React, { useState, useEffect } from 'react';
import { Card, Input, Select, Table, Tag, Space, Button, Pagination, Row, Col, Statistic, Spin, Alert } from 'antd';
import { SearchOutlined, ReloadOutlined, ExportOutlined, LikeOutlined, MessageOutlined, RetweetOutlined } from '@ant-design/icons';
import { postsAPI } from '../services/api';
import moment from 'moment';

const { Option } = Select;

const PostsPage = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0
    });
    const [filters, setFilters] = useState({
        search: '',
        sortBy: 'timestamp',
        sortOrder: 'desc'
    });

    useEffect(() => {
        fetchPosts();
    }, [pagination.current, filters]);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const response = await postsAPI.getPosts(
                pagination.current,
                pagination.pageSize,
                filters.search,
                filters.sortBy,
                filters.sortOrder
            );
            setPosts(response.data.posts || []);
            setPagination(prev => ({
                ...prev,
                total: response.data.total || 0
            }));
        } catch (err) {
            console.error('Error fetching posts:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (value) => {
        setFilters(prev => ({ ...prev, search: value }));
        setPagination(prev => ({ ...prev, current: 1 }));
    };

    const handleSortChange = (value) => {
        setFilters(prev => ({ ...prev, sortBy: value }));
    };

    const handleExport = () => {
        const csvContent = [
            ['Post ID', 'User', 'Content', 'Hashtags', 'Likes', 'Retweets', 'Comments', 'Platform', 'Date'].join(','),
            ...posts.map(post => [
                post.post_id || post._id,
                post.user_name || 'N/A',
                `"${(post.content || '').replace(/"/g, '""')}"`,
                (post.hashtags || []).join(';'),
                post.engagement?.likes || 0,
                post.engagement?.retweets || 0,
                post.engagement?.comments || 0,
                post.platform || 'twitter',
                moment(post.timestamp).format('YYYY-MM-DD HH:mm:ss')
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `posts_export_${moment().format('YYYY-MM-DD')}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const columns = [
        {
            title: 'User',
            dataIndex: 'user_name',
            key: 'user_name',
            width: 120,
            render: (text) => <strong>{text || 'Unknown'}</strong>
        },
        {
            title: 'Content',
            dataIndex: 'content',
            key: 'content',
            ellipsis: true,
            render: (text) => (
                <div style={{ maxWidth: 400 }}>
                    {text?.substring(0, 150)}
                    {text?.length > 150 && '...'}
                </div>
            )
        },
        {
            title: 'Hashtags',
            dataIndex: 'hashtags',
            key: 'hashtags',
            width: 200,
            render: (tags) => (
                <div>
                    {tags && tags.length > 0 ? (
                        tags.slice(0, 3).map((tag, idx) => (
                            <Tag key={idx} color="blue" style={{ marginBottom: '4px' }}>
                                #{tag}
                            </Tag>
                        ))
                    ) : (
                        <span style={{ color: '#999' }}>No hashtags</span>
                    )}
                    {tags && tags.length > 3 && <Tag>+{tags.length - 3}</Tag>}
                </div>
            )
        },
        {
            title: 'Engagement',
            key: 'engagement',
            width: 180,
            render: (_, record) => (
                <Space size="small">
                    <span><LikeOutlined /> {record.engagement?.likes || 0}</span>
                    <span><RetweetOutlined /> {record.engagement?.retweets || 0}</span>
                    <span><MessageOutlined /> {record.engagement?.comments || 0}</span>
                </Space>
            )
        },
        {
            title: 'Platform',
            dataIndex: 'platform',
            key: 'platform',
            width: 100,
            render: (platform) => (
                <Tag color={platform === 'twitter' ? 'blue' : platform === 'facebook' ? 'cyan' : 'purple'}>
                    {platform || 'twitter'}
                </Tag>
            )
        },
        {
            title: 'Date',
            dataIndex: 'timestamp',
            key: 'timestamp',
            width: 150,
            render: (date) => moment(date).format('MMM DD, YYYY')
        }
    ];

    const totalStats = posts.reduce((acc, post) => ({
        likes: acc.likes + (post.engagement?.likes || 0),
        retweets: acc.retweets + (post.engagement?.retweets || 0),
        comments: acc.comments + (post.engagement?.comments || 0)
    }), { likes: 0, retweets: 0, comments: 0 });

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <div>
                    <h1>Posts Management</h1>
                    <p style={{ margin: '8px 0 0 0', color: '#666', fontSize: '14px' }}>
                        Browse and search through all social media posts
                    </p>
                </div>
                <Button 
                    type="primary" 
                    icon={<ExportOutlined />} 
                    onClick={handleExport}
                    disabled={posts.length === 0}
                >
                    Export CSV
                </Button>
            </div>

            {/* Summary Stats */}
            <Row gutter={16} style={{ marginBottom: '24px' }}>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Total Posts"
                            value={pagination.total}
                            prefix={<MessageOutlined />}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Total Likes"
                            value={totalStats.likes}
                            prefix={<LikeOutlined />}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Total Engagement"
                            value={totalStats.likes + totalStats.retweets + totalStats.comments}
                            prefix={<RetweetOutlined />}
                        />
                    </Card>
                </Col>
            </Row>

            {/* Filters */}
            <Card style={{ marginBottom: '24px' }}>
                <Row gutter={16}>
                    <Col span={12}>
                        <Input
                            placeholder="Search posts by content or hashtags..."
                            prefix={<SearchOutlined />}
                            allowClear
                            size="large"
                            onPressEnter={(e) => handleSearch(e.target.value)}
                            onChange={(e) => !e.target.value && handleSearch('')}
                        />
                    </Col>
                    <Col span={6}>
                        <Select
                            placeholder="Sort by"
                            size="large"
                            style={{ width: '100%' }}
                            value={filters.sortBy}
                            onChange={handleSortChange}
                        >
                            <Option value="timestamp">Date</Option>
                            <Option value="engagement.likes">Likes</Option>
                            <Option value="engagement.retweets">Retweets</Option>
                        </Select>
                    </Col>
                    <Col span={6}>
                        <Button
                            icon={<ReloadOutlined />}
                            size="large"
                            onClick={fetchPosts}
                            loading={loading}
                        >
                            Refresh
                        </Button>
                    </Col>
                </Row>
            </Card>

            {/* Posts Table */}
            <Card>
                <Table
                    columns={columns}
                    dataSource={posts}
                    rowKey={(record) => record._id || record.post_id}
                    loading={loading}
                    pagination={false}
                    scroll={{ x: 1200 }}
                />
                <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'center' }}>
                    <Pagination
                        current={pagination.current}
                        total={pagination.total}
                        pageSize={pagination.pageSize}
                        onChange={(page) => setPagination(prev => ({ ...prev, current: page }))}
                        showSizeChanger={false}
                        showTotal={(total) => `Total ${total} posts`}
                    />
                </div>
            </Card>
        </div>
    );
};

export default PostsPage;

