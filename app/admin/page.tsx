'use client';

import { useEffect, useState } from "react";
import { Card, Statistic, Table, Tag } from "antd";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";

export default function DashboardPage() {
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        apiClient.get(apiEndpoints.adminStats).then(res => setStats(res.data));
    }, []);

    if (!stats) return null;

    return (
        <>
            <div className="admin-title"><h1>Dashboard</h1></div>

            <div className="admin-grid">
                <Card><Statistic title="Revenue" prefix="$" value={stats.revenue} precision={2} /></Card>
                <Card><Statistic title="Orders" value={stats.orders} /></Card>
                <Card><Statistic title="Products" value={stats.products} /></Card>
                <Card><Statistic title="Customers" value={stats.users} /></Card>
            </div>

            <div className="admin-two">
                <Card title="Recent orders">
                    <Table
                        size="small"
                        pagination={false}
                        rowKey="id"
                        dataSource={stats.recentOrders}
                        columns={[
                            { title: "Order", dataIndex: "orderNumber" },
                            { title: "Customer", dataIndex: ["user", "name"] },
                            { title: "Status", dataIndex: "status", render: (s) => <Tag>{s}</Tag> },
                            { title: "Total", dataIndex: "total", render: (t) => `$${t.toFixed(2)}` },
                        ]}
                    />
                </Card>

                <Card title="Low stock (1 or none left)">
                    <Table
                        size="small"
                        pagination={false}
                        rowKey="id"
                        dataSource={stats.lowStock}
                        columns={[
                            { title: "", dataIndex: "thumbnail", width: 60, render: (src) => <img src={src} alt="" className="admin-thumb" /> },
                            { title: "Product", dataIndex: "title" },
                            { title: "Stock", dataIndex: "stock", render: (n) => <Tag color={n === 0 ? "red" : "gold"}>{n}</Tag> },
                        ]}
                    />
                </Card>
            </div>
        </>
    );
}
