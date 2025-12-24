import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { PriceTrendDataPoint } from '../../types/api';

interface PriceTrendChartProps {
    data: PriceTrendDataPoint[];
    isLoading?: boolean;
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div style={{
                backgroundColor: 'rgba(15, 15, 20, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                padding: '12px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
                backdropFilter: 'blur(8px)'
            }}>
                <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '12px', marginBottom: '4px' }}>
                    {new Date(label).toLocaleTimeString()}
                </p>
                <p style={{ color: '#c084fc', fontSize: '14px', fontWeight: 'bold', margin: 0 }}>
                    {Number(payload[0].value).toFixed(2)} BK
                </p>
                <p style={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '10px', marginTop: '4px' }}>
                    Vol: {payload[0].payload.quantity}
                </p>
            </div>
        );
    }
    return null;
};

const PriceTrendChart: React.FC<PriceTrendChartProps> = ({ data, isLoading }) => {
    const chartData = useMemo(() => {
        return data.map(point => ({
            ...point,
            // Ensure timestamp is readable for XAxis if needed, usually we pass strings or timestamps
            timestamp: new Date(point.timestamp).getTime()
        }));
    }, [data]);

    if (isLoading) {
        return (
            <div style={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--invest-text-dim)',
                fontSize: '0.875rem'
            }}>
                加载中...
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div style={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--invest-text-dim)',
                fontSize: '0.875rem'
            }}>
                暂无价格数据
            </div>
        );
    }

    // Calculate min/max for YAxis domain to look better
    const prices = data.map(d => d.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const padding = (maxPrice - minPrice) * 0.1;

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                    <defs>
                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#c084fc" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#c084fc" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="rgba(255, 255, 255, 0.05)"
                    />
                    <XAxis
                        dataKey="timestamp"
                        type="number"
                        domain={['dataMin', 'dataMax']}
                        tickFormatter={(tick) => new Date(tick).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        stroke="rgba(255, 255, 255, 0.2)"
                        tick={{ fill: 'rgba(255, 255, 255, 0.4)', fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        minTickGap={30}
                    />
                    <YAxis
                        domain={[minPrice - padding, maxPrice + padding]}
                        stroke="rgba(255, 255, 255, 0.2)"
                        tick={{ fill: 'rgba(255, 255, 255, 0.4)', fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => value.toFixed(2)}
                        width={40}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                        type="monotone"
                        dataKey="price"
                        stroke="#a855f7"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorPrice)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

export default PriceTrendChart;
