'use client';

import { Button, Input, message, Upload } from "antd";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";

// An image URL field with an Upload button. Works as a Form.Item control.
export default function ImageInput({ value, onChange }: { value?: string; onChange?: (url: string) => void }) {
    const upload = async (file: File) => {
        const form = new FormData();
        form.append("file", file);
        try {
            const res = await apiClient.post(apiEndpoints.upload, form);
            onChange?.(res.data.url);
        } catch (err: any) {
            message.error(String(err.response?.data?.message));
        }
        return false; // we upload ourselves
    };

    return (
        <div>
            <Input value={value} onChange={(e) => onChange?.(e.target.value)} placeholder="https://... or upload a file" />
            <Upload accept="image/*" showUploadList={false} beforeUpload={upload}>
                <Button style={{ marginTop: 8 }}>Upload image</Button>
            </Upload>
            {value && <img src={value} alt="" className="admin-thumb" style={{ marginLeft: 12, marginTop: 8, verticalAlign: "bottom" }} />}
        </div>
    );
}
