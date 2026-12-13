'use client';

import { useEffect, useState } from "react";
import { Input, message, Select, Table } from "antd";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";

const statuses = ["PENDING", "PAID", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"];

export default function OrdersPage() {
    const [orders, setOrders] = useState<any[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState<string>();
    const [search, setSearch] = useState("");

    const load = () => {
        apiClient.get(apiEndpoints.adminOrders, { params: { page, limit: 10, status, search: search || undefined } })
            .then(res => {
                setOrders(res.data.items);
                setTotal(res.data.meta.total);
            });
    };
    useEffect(load, [page, status, search]);

    const changeStatus = async (id: string, newStatus: string) => {
        try {
            await apiClient.patch(apiEndpoints.adminOrderStatus(id), { status: newStatus });
            message.success("Status updated");
            load();
        } catch (err: any) {
            message.error(String(err.response?.data?.message));
        }
    };

    return (
        <>
            <div className="admin-title"><h1>Orders</h1></div>

            <div className="admin-toolbar">
                <Input.Search
                    placeholder="Order number, name or email"
                    allowClear
                    style={{ maxWidth: 320 }}
                    onSearch={(value) => { setPage(1); setSearch(value); }}
                />
                <Select
                    placeholder="All statuses"
                    allowClear
                    style={{ width: 180 }}
                    options={statuses.map(s => ({ value: s, label: s }))}
                    onChange={(value) => { setPage(1); setStatus(value); }}
                />
            </div>

            <Table
                rowKey="id"
                dataSource={orders}
                pagination={{ current: page, pageSize: 10, total, onChange: setPage, showSizeChanger: false }}
                expandable={{
                    expandedRowRender: (order) => (
                        <div>
                            {order.items.map((item: any) => (
                                <div key={item.id}>{item.quantity} x {item.title}</div>
                            ))}
                            <div style={{ marginTop: 8, opacity: 0.7 }}>
                                Ship to: {order.shippingAddress.fullName}, {order.shippingAddress.line1}, {order.shippingAddress.city}, {order.shippingAddress.country} ({order.shippingAddress.phone})
                            </div>
                        </div>
                    ),
                }}
                columns={[
                    { title: "Order", dataIndex: "orderNumber" },
                    { title: "Date", dataIndex: "createdAt", render: (d) => new Date(d).toLocaleDateString() },
                    { title: "Customer", render: (_, o) => `${o.user.name} (${o.user.email})` },
                    { title: "Total", dataIndex: "total", render: (t) => `$${t.toFixed(2)}` },
                    {
                        title: "Status",
                        dataIndex: "status",
                        render: (value, order) => (
                            <Select
                                value={value}
                                style={{ width: 140 }}
                                disabled={value === "CANCELLED"}
                                options={statuses.map(s => ({ value: s, label: s }))}
                                onChange={(newStatus) => changeStatus(order.id, newStatus)}
                            />
                        ),
                    },
                ]}
            />
        </>
    );
}
