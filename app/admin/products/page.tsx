'use client';

import { useEffect, useState } from "react";
import { Button, Form, Input, InputNumber, message, Modal, Popconfirm, Select, Space, Table, Tag } from "antd";
import { MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import ImageInput from "../ImageInput";

export default function ProductsPage() {
    const [products, setProducts] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [editing, setEditing] = useState<any>(null); // null = closed, {} = new product
    const [form] = Form.useForm();

    const loadProducts = () => {
        apiClient.get(apiEndpoints.getProducts, { params: { page, limit: 10, search: search || undefined } })
            .then(res => {
                setProducts(res.data.items);
                setTotal(res.data.meta.total);
            });
    };

    useEffect(loadProducts, [page, search]);
    useEffect(() => {
        apiClient.get(apiEndpoints.getCategories).then(res => setCategories(res.data));
    }, []);

    const openForm = (product: any) => {
        // The list has no description, so load the full product when editing
        if (product.id) {
            apiClient.get(apiEndpoints.getProduct(product.id)).then(res => {
                form.setFieldsValue({ ...res.data, categoryId: res.data.categoryId });
                setEditing(product);
            });
        } else {
            form.resetFields();
            setEditing({});
        }
    };

    const handleSave = async (values: any) => {
        try {
            // Keep only the facts that have a label and a value
            const specs = (values.specs || []).filter((spec: any) => spec?.label && spec?.value);
            const body = { ...values, specs, images: [values.thumbnail] };
            if (editing.id) await apiClient.patch(apiEndpoints.adminProduct(editing.id), body);
            else await apiClient.post(apiEndpoints.adminProducts, body);
            message.success("Saved");
            setEditing(null);
            loadProducts();
        } catch (err: any) {
            message.error(String(err.response?.data?.message));
        }
    };

    const handleDelete = (id: string) => {
        apiClient.delete(apiEndpoints.adminProduct(id)).then(() => {
            message.success("Deleted");
            loadProducts();
        });
    };

    return (
        <>
            <div className="admin-title">
                <h1>Products</h1>
                <Button type="primary" onClick={() => openForm({})}>+ Add product</Button>
            </div>

            <div className="admin-toolbar">
                <Input.Search
                    placeholder="Search products"
                    allowClear
                    style={{ maxWidth: 320 }}
                    onSearch={(value) => { setPage(1); setSearch(value); }}
                />
            </div>

            <Table
                rowKey="id"
                dataSource={products}
                pagination={{ current: page, pageSize: 10, total, onChange: setPage, showSizeChanger: false }}
                columns={[
                    {
                        title: "Product",
                        render: (_, product) => (
                            <div className="product-cell">
                                <img src={product.thumbnail} alt="" className="admin-thumb" />
                                <div>
                                    <div className="product-cell-title">{product.title}</div>
                                    <div className="product-cell-sub">{product.brand}</div>
                                </div>
                            </div>
                        ),
                    },
                    { title: "Category", dataIndex: ["category", "name"], render: (name) => <Tag>{name}</Tag> },
                    {
                        title: "Price",
                        render: (_, product) => (
                            <>
                                <span className="price-now">${product.discountedPrice}</span>
                                {product.discountPercentage > 0 && <span className="price-old">${product.price}</span>}
                                {product.discountPercentage > 0 && <span className="price-off">{product.discountPercentage}% off</span>}
                            </>
                        ),
                    },
                    {
                        title: "Stock",
                        dataIndex: "stock",
                        render: (n) => (
                            <Tag color={n === 0 ? "red" : n === 1 ? "gold" : "green"}>
                                {n === 0 ? "Sold out" : n === 1 ? "Only 1 left" : `${n} in stock`}
                            </Tag>
                        ),
                    },
                    {
                        title: "",
                        align: "right",
                        render: (_, product) => (
                            <Space>
                                <Button size="small" onClick={() => openForm(product)}>Edit</Button>
                                <Popconfirm title="Delete this product?" onConfirm={() => handleDelete(product.id)}>
                                    <Button size="small" danger>Delete</Button>
                                </Popconfirm>
                            </Space>
                        ),
                    },
                ]}
            />

            <Modal
                title={editing?.id ? "Edit product" : "New product"}
                open={!!editing}
                onCancel={() => setEditing(null)}
                onOk={() => form.submit()}
                okText="Save"
                width={760}
                destroyOnHidden
                forceRender
            >
                <Form form={form} layout="vertical" onFinish={handleSave} initialValues={{ discountPercentage: 0, stock: 1, tags: [], specs: [] }}>
                    <Form.Item name="title" label="Title" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="titleKa" label="Title in Georgian"><Input /></Form.Item>
                    <Form.Item name="description" label="Description" rules={[{ required: true }]}><Input.TextArea rows={4} /></Form.Item>
                    <Form.Item name="descriptionKa" label="Description in Georgian"><Input.TextArea rows={4} /></Form.Item>
                    <Space size="middle" wrap>
                        <Form.Item name="categoryId" label="Category" rules={[{ required: true }]}>
                            <Select style={{ width: 200 }} options={categories.map(c => ({ value: c.id, label: c.name }))} />
                        </Form.Item>
                        <Form.Item name="brand" label="Atelier / brand" rules={[{ required: true }]}><Input style={{ width: 200 }} /></Form.Item>
                    </Space>
                    <Space size="middle" wrap>
                        <Form.Item name="price" label="Price ($)" rules={[{ required: true }]}><InputNumber min={0} /></Form.Item>
                        <Form.Item name="discountPercentage" label="Discount (%)"><InputNumber min={0} max={100} /></Form.Item>
                        <Form.Item name="stock" label="Stock" rules={[{ required: true }]}><InputNumber min={0} /></Form.Item>
                    </Space>
                    <Form.Item name="tags" label="Tags"><Select mode="tags" tokenSeparators={[","]} /></Form.Item>
                    <Form.Item name="thumbnail" label="Image" rules={[{ required: true }]}><ImageInput /></Form.Item>

                    <Form.Item name="story" label="The story of this piece (history, heritage)"><Input.TextArea rows={3} /></Form.Item>
                    <Form.Item name="storyKa" label="The story in Georgian"><Input.TextArea rows={3} /></Form.Item>

                    <div style={{ marginBottom: 8 }}>Facts shown on the product page (leather type, gold weight, size, care...)</div>
                    <Form.List name="specs">
                        {(fields, { add, remove }) => (
                            <>
                                {fields.map(({ key, name }) => (
                                    <Space key={key} align="start" wrap style={{ marginBottom: 8 }}>
                                        <Form.Item name={[name, "label"]} noStyle><Input placeholder="Label (EN)" style={{ width: 110 }} /></Form.Item>
                                        <Form.Item name={[name, "labelKa"]} noStyle><Input placeholder="Label (GE)" style={{ width: 110 }} /></Form.Item>
                                        <Form.Item name={[name, "value"]} noStyle><Input placeholder="Value (EN)" style={{ width: 215 }} /></Form.Item>
                                        <Form.Item name={[name, "valueKa"]} noStyle><Input placeholder="Value (GE)" style={{ width: 215 }} /></Form.Item>
                                        <MinusCircleOutlined onClick={() => remove(name)} style={{ marginTop: 9 }} />
                                    </Space>
                                ))}
                                <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />}>Add a fact</Button>
                            </>
                        )}
                    </Form.List>
                </Form>
            </Modal>
        </>
    );
}
