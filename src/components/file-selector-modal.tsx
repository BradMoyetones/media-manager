import { useState, useEffect, useCallback } from 'react';
import { 
    X, 
    Upload, 
    Image as ImageIcon, 
    Check, 
    Loader2, 
    FileText, 
    Search
} from 'lucide-react';
import { Dropzone, DropzoneTrigger, DropzoneContent, DropzoneInput, DropzoneMessage } from '@/components/brad-ui/dropzone';
import { filesService } from '@/services/filesService';
import type { FileDetailed } from '@/types';

// Utility for formatting bytes
const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

interface FileSelectorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (files: FileDetailed[]) => void;
    multiple?: boolean;
    allowedTypes?: string[]; // e.g. ['image/*', 'application/pdf']
}

export default function FileSelectorModal({ 
    isOpen, 
    onClose, 
    onSelect, 
    multiple = true,
    allowedTypes = ['image/png', 'image/jpeg', 'image/webp'] 
}: FileSelectorModalProps) {
    
    const [activeTab, setActiveTab] = useState<'library' | 'upload'>('library');
    const [files, setFiles] = useState<FileDetailed[]>([]);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch initial data
    const fetchFiles = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await filesService.getAll({ search: searchTerm });
            setFiles(response.data);
        } catch (error) {
            console.error("Error fetching files:", error);
        } finally {
            setIsLoading(false);
        }
    }, [searchTerm]);

    useEffect(() => {
        if (isOpen) {
            fetchFiles();
        } else {
            // Reset selection on close if needed, or keep state
            setSelectedIds(new Set());
            setActiveTab('library');
        }
    }, [isOpen, fetchFiles]);

    const handleFileSelect = (file: FileDetailed) => {
        setSelectedIds(prev => {
            const next = new Set(multiple ? prev : []);
            if (next.has(file.id)) {
                next.delete(file.id);
            } else {
                next.add(file.id);
            }
            return next;
        });
    };

    const handleConfirm = () => {
        const selectedFiles = files.filter(f => selectedIds.has(f.id));
        onSelect(selectedFiles);
        onClose();
    };

    const handleUpload = async (uploadedFiles: File[]) => {
        setIsUploading(true);
        try {
            // Construct the payload as expected by your Zod Schema and Service
            const metadata = uploadedFiles.map(f => ({
                filename: f.name,
                size: f.size,
                mime_type: f.type,
                last_modified: new Date(f.lastModified).toISOString()
            }));

            const result = await filesService.create({
                files: uploadedFiles,
                metadata: metadata
            });

            // Refresh list and auto-select uploaded files
            await fetchFiles();
            
            // Auto-select the newly uploaded files
            if (result.length > 0) {
                 const newIds = new Set(selectedIds);
                 if (!multiple) newIds.clear(); // If single select, clear previous
                 
                 result.forEach(f => newIds.add(f.id));
                 setSelectedIds(newIds);
            }
            
            // Switch back to library view
            setActiveTab('library');

        } catch (error) {
            console.error("Upload failed", error);
            alert("Error uploading files");
        } finally {
            setIsUploading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop */}
            <div 
                className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity animate-in fade-in" 
                onClick={onClose}
            />
            
            {/* Modal Content */}
            <div className="relative flex flex-col w-full max-w-4xl max-h-[90vh] bg-background rounded-lg shadow-2xl border animate-in zoom-in-95 duration-200 overflow-hidden">
                
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b">
                    <div>
                        <h2 className="text-lg font-semibold">Media Library</h2>
                        <p className="text-sm text-muted-foreground">Select or upload assets for your project.</p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-muted transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Tabs & Toolbar */}
                <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-3 border-b gap-4">
                    <div className="flex p-1 bg-muted rounded-lg w-full sm:w-auto">
                        <button
                            onClick={() => setActiveTab('library')}
                            className={`flex-1 sm:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                                activeTab === 'library' 
                                ? 'bg-background shadow-sm text-foreground' 
                                : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            Library
                        </button>
                        <button
                            onClick={() => setActiveTab('upload')}
                            className={`flex-1 sm:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                                activeTab === 'upload' 
                                ? 'bg-background shadow-sm text-foreground' 
                                : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            Upload
                        </button>
                    </div>

                    {activeTab === 'library' && (
                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <input 
                                type="text"
                                placeholder="Search files..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 text-sm bg-muted/40 border border-transparent focus:bg-background focus:border-primary rounded-md outline-none transition-all"
                            />
                        </div>
                    )}
                </div>

                {/* Main Content Area */}
                <div className="flex-1 overflow-y-auto min-h-[400px] bg-muted/10 p-6 relative">
                    
                    {activeTab === 'library' && (
                        <>
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                                    <Loader2 className="w-8 h-8 animate-spin mb-2" />
                                    <p>Loading your files...</p>
                                </div>
                            ) : files.length > 0 ? (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                    {files.map((file) => {
                                        const isSelected = selectedIds.has(file.id);
                                        const isImage = file.mime_type.startsWith('image/');

                                        return (
                                            <div 
                                                key={file.id}
                                                onClick={() => handleFileSelect(file)}
                                                className={`
                                                    group relative aspect-square rounded-lg cursor-pointer overflow-hidden border-2 transition-all
                                                    ${isSelected 
                                                        ? 'border-primary ring-2 ring-primary ring-offset-2' 
                                                        : 'border-transparent hover:border-muted-foreground/30'
                                                    }
                                                `}
                                            >
                                                {isImage ? (
                                                    <img 
                                                        src={file.url} 
                                                        alt={file.filename} 
                                                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex flex-col items-center justify-center bg-muted">
                                                        <FileText className="w-8 h-8 text-muted-foreground" />
                                                        <span className="text-xs text-muted-foreground mt-2 px-2 truncate w-full text-center">
                                                            {file.filename}
                                                        </span>
                                                    </div>
                                                )}
                                                
                                                {/* Selection Check Overlay */}
                                                <div className={`
                                                    absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center
                                                    transition-all duration-200
                                                    ${isSelected ? 'bg-primary text-primary-foreground scale-100' : 'bg-black/40 text-transparent scale-90 opacity-0 group-hover:opacity-100'}
                                                `}>
                                                    <Check className="w-3.5 h-3.5" />
                                                </div>

                                                {/* Info Overlay (on hover) */}
                                                <div className="absolute inset-x-0 bottom-0 p-2 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <p className="text-xs text-white truncate font-medium">{file.filename}</p>
                                                    <p className="text-[10px] text-white/70">{formatBytes(file.size)}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                                        <ImageIcon className="w-8 h-8 opacity-50" />
                                    </div>
                                    <p className="font-medium">No files found</p>
                                    <p className="text-sm">Upload some files to get started</p>
                                    <button 
                                        onClick={() => setActiveTab('upload')}
                                        className="mt-4 text-primary hover:underline text-sm font-medium"
                                    >
                                        Go to Upload
                                    </button>
                                </div>
                            )}
                        </>
                    )}

                    {activeTab === 'upload' && (
                        <div className="h-full flex flex-col items-center justify-center max-w-xl mx-auto">
                            {isUploading ? (
                                <div className="text-center space-y-4">
                                    <div className="relative w-20 h-20 mx-auto">
                                        <div className="absolute inset-0 rounded-full border-4 border-muted"></div>
                                        <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
                                        <Upload className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
                                    </div>
                                    <h3 className="text-xl font-semibold">Uploading Files...</h3>
                                    <p className="text-muted-foreground">Please wait while we process your assets.</p>
                                </div>
                            ) : (
                                <div className="w-full">
                                    <Dropzone 
                                        onFilesDrop={handleUpload}
                                        accept={allowedTypes}
                                        multiple={true}
                                        maxSize={1024 * 1024 * 10} // 10MB limit
                                    >
                                        <DropzoneTrigger className="w-full h-64 sm:h-80 bg-background hover:bg-muted/30 border-dashed border-2">
                                            <DropzoneContent>
                                                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary group-hover:scale-110 transition-transform duration-300">
                                                    <Upload className="w-8 h-8" />
                                                </div>
                                                <h3 className="text-lg font-semibold text-foreground mb-1">
                                                    Drag & drop or click to upload
                                                </h3>
                                                <p className="text-sm text-muted-foreground mb-4">
                                                    Support for {allowedTypes.map(t => t.split('/')[1].toUpperCase()).join(', ')}
                                                </p>
                                                <div className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium shadow hover:bg-primary/90 transition-colors">
                                                    Choose Files
                                                </div>
                                            </DropzoneContent>
                                        </DropzoneTrigger>
                                        <DropzoneInput />
                                        <DropzoneMessage className="text-center mt-4" />
                                    </Dropzone>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-6 py-4 border-t bg-muted/20">
                    <div className="text-sm text-muted-foreground">
                        {selectedIds.size} file{selectedIds.size !== 1 ? 's' : ''} selected
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-foreground bg-background border rounded-md hover:bg-muted transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={selectedIds.size === 0 || isLoading || isUploading}
                            className={`
                                px-4 py-2 text-sm font-medium text-primary-foreground rounded-md shadow-sm transition-all
                                ${selectedIds.size === 0 || isLoading || isUploading
                                    ? 'bg-primary/50 cursor-not-allowed'
                                    : 'bg-primary hover:bg-primary/90'
                                }
                            `}
                        >
                            {isLoading ? 'Loading...' : `Insert ${selectedIds.size > 0 ? `(${selectedIds.size})` : ''}`}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}