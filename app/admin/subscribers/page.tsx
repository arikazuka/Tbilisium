'use client';

import { useEffect, useState } from "react";
import { Button, Input, message, Popconfirm, Table } from "antd";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";

export default function SubscribersPage() {
    const [subscribers, setSubscribers] = useState<any[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");

    const load = () => {
        apiClient.get(apiEndpoints.adminSubscribers, { params: { page, limit: 10, search: search || undefined } })
            .then(res => {
                setSubscribers(res.data.items);
                setTotal(res.data.meta.total);
            });
    };
    useEffect(load, [page, search]);

    const handleDelete = async (id: string) => {
        try {
            await apiClient.delete(apiEndpoints.adminSubscriber(id));
            message.success("Removed");
            load();
        } catch (err: any) {
            message.error(String(err.response?.data?.message));
        }
    };

    return (
        <>
            <div className="admin-title"><h1>Subscribers</h1></div>

            <div className="admin-toolbar">
                <Input.Search
                    placeholder="Search emails"
                    allowClear
                    style={{ maxWidth: 320 }}
                    onSearch={(value) => { setPage(1); setSearch(value); }}
                />
            </div>

            <Table
                rowKey="id"
                dataSource={subscribers}
                pagination={{ current: page, pageSize: 10, total, onChange: setPage, showSizeChanger: false }}
                columns={[
                    { title: "Email", dataIndex: "email" },
                    { title: "Joined", dataIndex: "createdAt", render: (d) => new Date(d).toLocaleString() },
                    {
                        title: "",
                        align: "right",
                        render: (_, subscriber) => (
                            <Popconfirm title="Remove this subscriber?" onConfirm={() => handleDelete(subscriber.id)}>
                                <Button size="small" danger>Remove</Button>
                            </Popconfirm>
                        ),
                    },
                ]}
            />
        </>
    );
}
