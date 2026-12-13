'use client';

import { useEffect, useState } from "react";
import { Button, Form, Input, InputNumber, message, Modal, Popconfirm, Select, Switch, Table } from "antd";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";

export default function CouponsPage() {
    const [coupons, setCoupons] = useState<any[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [form] = Form.useForm();

    const load = () => {
        apiClient.get(apiEndpoints.adminCoupons).then(res => setCoupons(res.data));
    };
    useEffect(load, []);

    const handleCreate = async (values: any) => {
        try {
            await apiClient.post(apiEndpoints.adminCoupons, values);
            message.success("Coupon created");
            setIsOpen(false);
            form.resetFields();
            load();
        } catch (err: any) {
            message.error(String(err.response?.data?.message));
        }
    };

    const toggleActive = (code: string, active: boolean) => {
        apiClient.patch(apiEndpoints.adminCoupon(code), { active }).then(load);
    };

    const handleDelete = (code: string) => {
        apiClient.delete(apiEndpoints.adminCoupon(code)).then(load);
    };

    return (
        <>
            <div className="admin-title">
                <h1>Coupons</h1>
                <Button type="primary" onClick={() => setIsOpen(true)}>+ Add coupon</Button>
            </div>

            <Table
                rowKey="code"
                dataSource={coupons}
                pagination={false}
                columns={[
                    { title: "Code", dataIndex: "code" },
                    { title: "Description", dataIndex: "description" },
                    { title: "Discount", render: (_, c) => (c.type === "PERCENT" ? `${c.value}%` : `$${c.value}`) },
                    { title: "Min. order", dataIndex: "minSubtotal", render: (n) => (n ? `$${n}` : "-") },
                    { title: "Max discount", dataIndex: "maxDiscount", render: (n) => (n ? `$${n}` : "-") },
                    { title: "Active", dataIndex: "active", render: (active, c) => <Switch checked={active} onChange={(value) => toggleActive(c.code, value)} /> },
                    {
                        title: "",
                        render: (_, c) => (
                            <Popconfirm title="Delete this coupon?" onConfirm={() => handleDelete(c.code)}>
                                <Button size="small" danger>Delete</Button>
                            </Popconfirm>
                        ),
                    },
                ]}
            />

            <Modal title="New coupon" open={isOpen} onCancel={() => setIsOpen(false)} onOk={() => form.submit()} okText="Create" forceRender>
                <Form form={form} layout="vertical" onFinish={handleCreate} initialValues={{ type: "PERCENT", minSubtotal: 0 }}>
                    <Form.Item name="code" label="Code" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="description" label="Description" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="type" label="Type">
                        <Select options={[{ value: "PERCENT", label: "Percent off" }, { value: "FIXED", label: "Fixed amount off" }]} />
                    </Form.Item>
                    <Form.Item name="value" label="Value" rules={[{ required: true }]}><InputNumber min={0} /></Form.Item>
                    <Form.Item name="minSubtotal" label="Minimum order ($)"><InputNumber min={0} /></Form.Item>
                    <Form.Item name="maxDiscount" label="Maximum discount ($, optional)"><InputNumber min={0} /></Form.Item>
                </Form>
            </Modal>
        </>
    );
}
