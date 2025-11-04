import React from 'react';
import { List, Tag, Typography } from 'antd';
import { TagOutlined } from '@ant-design/icons';

const { Text } = Typography;

const HashtagAnalysis = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                No hashtag data available
            </div>
        );
    }

    // Sort hashtags by count (if count exists) or use as-is
    const sortedHashtags = [...data].sort((a, b) => {
        const countA = a.count || a.occurrences || 0;
        const countB = b.count || b.occurrences || 0;
        return countB - countA;
    }).slice(0, 10); // Top 10 hashtags

    return (
        <div>
            <List
                size="small"
                dataSource={sortedHashtags}
                renderItem={(item, index) => {
                    const hashtag = item.hashtag || item._id || item;
                    const count = item.count || item.occurrences || 0;
                    const colors = ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2', '#eb2f96', '#fa541c', '#2f54eb', '#a0d911'];
                    const color = colors[index % colors.length];
                    
                    return (
                        <List.Item className="hashtag-list-item">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                                <TagOutlined style={{ color, fontSize: '16px', fontWeight: 'bold' }} />
                                <Text strong style={{ fontSize: '15px', fontWeight: 600 }}>#{hashtag}</Text>
                            </div>
                            <Tag 
                                color={color} 
                                style={{ 
                                    margin: 0,
                                    borderRadius: '12px',
                                    padding: '2px 12px',
                                    fontWeight: 600,
                                    fontSize: '13px'
                                }}
                            >
                                {count}
                            </Tag>
                        </List.Item>
                    );
                }}
            />
        </div>
    );
};

export default HashtagAnalysis;

