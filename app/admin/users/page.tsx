'use client';

import { useEffect, useState } from "react";
import { Button, Form, Input, message, Modal, Select, Switch, Table } from "antd";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";

export default function UsersPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [passwordUser, setPasswordUser] = useState<any>(null);
    const [form] = Form.useForm();

    const load = () => {
        apiClient.get(apiEndpoints.adminUsers, { params: { page, limit: 10, search: search || undefined } })
            .then(res => {
                setUsers(res.data.items);
                setTotal(res.data.meta.total);
            });
    };
    useEffect(load, [page, search]);

    const update = async (id: string, changes: { role?: string; blocked?: boolean }) => {
        try {
            await apiClient.patch(apiEndpoints.adminUser(id), changes);
            load();
        } catch (err: any) {
            message.error(String(err.response?.data?.message));
        }
    };

    const savePassword = async ({ password }: { password: string }) => {
        try {
            await apiClient.patch(apiEndpoints.adminUserPassword(passwordUser.id), { password });
            message.success(`New password saved for ${passwordUser.name}`);
            setPasswordUser(null);
        } catch (err: any) {
            message.error(String(err.response?.data?.message));
        }
    };

    return (
        <>
            <div className="admin-title"><h1>Users</h1></div>

            <div className="admin-toolbar">
                <Input.Search
                    placeholder="Search name or email"
                    allowClear
                    style={{ maxWidth: 320 }}
                    onSearch={(value) => { setPage(1); setSearch(value); }}
                />
            </div>

            <Table
                rowKey="id"
                dataSource={users}
                pagination={{ current: page, pageSize: 10, total, onChange: setPage, showSizeChanger: false }}
                columns={[
                    { title: "Name", dataIndex: "name" },
                    { title: "Email", dataIndex: "email" },
                    { title: "Joined", dataIndex: "createdAt", render: (d) => new Date(d).toLocaleDateString() },
                    { title: "Orders", dataIndex: ["_count", "orders"] },
                    {
                        title: "Role",
                        dataIndex: "role",
                        render: (role, user) => (
                            <Select
                                value={role}
                                style={{ width: 110 }}
                                options={[{ value: "USER", label: "User" }, { value: "ADMIN", label: "Admin" }]}
                                onChange={(value) => update(user.id, { role: value })}
                            />
                        ),
                    },
                    {
                        title: "Blocked",
                        dataIndex: "blocked",
                        render: (blocked, user) => <Switch checked={blocked} onChange={(value) => update(user.id, { blocked: value })} />,
                    },
                    {
                        title: "Password",
                        key: "password",
                        render: (_, user) => <Button size="small" onClick={() => setPasswordUser(user)}>Set new</Button>,
                    },
                ]}
            />

            <Modal
                title={`New password for ${passwordUser?.name}`}
                open={!!passwordUser}
                onCancel={() => setPasswordUser(null)}
                onOk={() => form.submit()}
                okText="Save password"
                afterClose={() => form.resetFields()}
                forceRender
            >
                <Form form={form} layout="vertical" onFinish={savePassword}>
                    <Form.Item
                        name="password"
                        label="New password"
                        extra="The old password stops working. Tell the customer the new one."
                        rules={[{ required: true, min: 6, message: "At least 6 characters" }]}
                    >
                        <Input.Password autoComplete="new-password" />
                    </Form.Item>
                </Form>
            </Modal>
        </>
    );
}
