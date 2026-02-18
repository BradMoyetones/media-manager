import type { FileDetailed, PaginatedResponse, QueryParams, UploadFileFormValues } from "../types";

// Helper to delay execution to simulate network latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock Data Store
let mockFiles: FileDetailed[] = Array.from({ length: 12 }).map((_, i) => ({
    id: `file-${i + 1}`,
    created_at: new Date().toISOString(),
    updated_at: null,
    user_id: "user-1",
    filename: `image_${i + 1}.jpg`,
    url: `https://picsum.photos/seed/${i + 100}/400/400`, // Random consistent images
    size: 1024 * 1024 * (Math.random() * 5 + 1),
    mime_type: "image/jpeg",
    last_modified: new Date().toISOString(),
    user: {
        id: "user-1",
        created_at: new Date().toISOString(),
        updated_at: null,
        name: "John Doe",
        email: "john@example.com"
    }
}));

const filesService = {
    create: async (data: UploadFileFormValues): Promise<FileDetailed[]> => {
        // Simulate network request
        await delay(1500);

        const newFiles: FileDetailed[] = data.files.map((file, index) => {
            const meta = data.metadata[index];
            return {
                id: `new-${Date.now()}-${index}`,
                created_at: new Date().toISOString(),
                updated_at: null,
                user_id: "user-1",
                filename: meta.filename,
                url: URL.createObjectURL(file), // Local blob for preview
                size: meta.size,
                mime_type: meta.mime_type,
                last_modified: meta.last_modified,
                user: {
                    id: "user-1",
                    created_at: new Date().toISOString(),
                    updated_at: null,
                    name: "John Doe",
                    email: "john@example.com"
                }
            };
        });

        // Prepend new files to mock store
        mockFiles = [...newFiles, ...mockFiles];
        
        return newFiles;
    },

    getAll: async (params?: QueryParams): Promise<PaginatedResponse<FileDetailed>> => {
        await delay(800); // Simulate loading
        
        // Mock filtering/pagination logic
        let results = [...mockFiles];
        if (params?.search) {
            results = results.filter(f => f.filename.toLowerCase().includes(params.search!.toLowerCase()));
        }

        return {
            data: results,
            meta: {
                total: results.length,
                page: params?.page || 1,
                last_page: 1
            }
        };
    },

    getById: async (id: string): Promise<FileDetailed> => {
        await delay(500);
        const file = mockFiles.find(f => f.id === id);
        if (!file) throw new Error("File not found");
        return file;
    },

    delete: async (id: string): Promise<string> => {
        await delay(500);
        mockFiles = mockFiles.filter(f => f.id !== id);
        return "File deleted successfully";
    },
};

export { filesService };