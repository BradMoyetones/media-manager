export interface BaseEntity {
    id: string;
    created_at: string;
    updated_at: string | null;
    deleted_at?: string | null;
}

export interface User extends BaseEntity {
    name: string;
    email: string;
}

export interface FileEntity extends BaseEntity {
    user_id: string;
    filename: string;
    url: string; // Added for frontend display purposes
    size: number;
    mime_type: string;
    last_modified: string;
}

export type FileDetailed = FileEntity & {
    user: User;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        last_page: number;
    }
}

export interface QueryParams {
    page?: number;
    search?: string;
    type?: string;
}

export interface UploadFileFormValues {
    // In a real app, this would likely be FormData, but keeping per your schema structure request
    files: File[]; 
    metadata: {
        filename: string;
        size: number;
        mime_type: string;
        last_modified: string;
    }[];
}