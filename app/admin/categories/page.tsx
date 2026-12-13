'use client';

import { useEffect, useState } from "react";
import { Button, Form, Input, message, Modal, Popconfirm, Space, Table } from "antd";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import ImageInput from "../ImageInput";

export default function CategoriesPage() {
    const [categories, setCategories] = useState<any[]>([]);
    const [editing, setEditing] = useState<any>(null); // null = closed, {} = new category
    const [form] = Form.useForm();

    const load = () => {
        apiClient.get(apiEndpoints.getCategories).then(res => setCategories(res.data));
    };
    useEffect(load, []);

    const openForm = (category: any) => {
        form.setFieldsValue({ name: category.name, imageUrl: category.imageUrl });
        setEditing(category);
    };

    const handleSave = async (values: any) => {
        try {
            if (editing.id) await apiClient.patch(apiEndpoints.adminCategory(editing.id), values);
            else await apiClient.post(apiEndpoints.adminCategories, values);
            message.success("Saved");
            setEditing(null);
            load();
        } catch (err: any) {
            message.error(String(err.response?.data?.message));
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await apiClient.delete(apiEndpoints.adminCategory(id));
            message.success("Deleted");
            load();
        } catch (err: any) {
            message.error(String(err.response?.data?.message));
        }
    };

    return (
        <>
            <div className="admin-title">
                <h1>Categories</h1>
                <Button type="primary" onClick={() => openForm({})}>+ Add category</Button>
            </div>

            <Table
                rowKey="id"
                dataSource={categories}
                pagination={false}
                columns={[
                    { title: "", dataIndex: "imageUrl", width: 70, render: (src) => src && <img src={src} alt="" className="admin-thumb" /> },
                    { title: "Name", dataIndex: "name" },
                    { title: "Products", dataIndex: "productCount" },
                    {
                        title: "",
                        render: (_, category) => (
                            <Space>
                                <Button size="small" onClick={() => openForm(category)}>Edit</Button>
                                <Popconfirm title="Delete this category?" onConfirm={() => handleDelete(category.id)}>
                                    <Button size="small" danger>Delete</Button>
                                </Popconfirm>
                            </Space>
                        ),
                    },
                ]}
            />

            <Modal
                title={editing?.id ? "Edit category" : "New category"}
                open={!!editing}
                onCancel={() => setEditing(null)}
                onOk={() => form.submit()}
                okText="Save"
                destroyOnHidden
                forceRender
            >
                <Form form={form} layout="vertical" onFinish={handleSave}>
                    <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="imageUrl" label="Cover image"><ImageInput /></Form.Item>
                </Form>
            </Modal>
        </>
    );
}
