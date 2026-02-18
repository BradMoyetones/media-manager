import { useState } from 'react';
import FileSelectorModal from '@/components/file-selector-modal';
import { type FileDetailed } from '@/types';
import { ImagePlus, Trash2 } from 'lucide-react';

export default function App() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<FileDetailed[]>([]);

    const handleSelectFiles = (files: FileDetailed[]) => {
        // Just append for demo purposes, or replace depending on logic
        setSelectedFiles(prev => {
            const newFiles = [...prev];
            files.forEach(f => {
                if (!newFiles.find(existing => existing.id === f.id)) {
                    newFiles.push(f);
                }
            });
            return newFiles;
        });
        console.log("Files selected:", files);
    };

    const removeFile = (id: string) => {
        setSelectedFiles(prev => prev.filter(f => f.id !== id));
    };

    return (
        <div className="min-h-screen bg-background flex flex-col font-sans">
            {/* Header */}
            <header className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center font-bold text-lg">
                        M
                    </div>
                    <h1 className="text-xl font-bold tracking-tight">Media Manager Demo</h1>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm"
                >
                    <ImagePlus className="w-4 h-4" />
                    Open Gallery
                </button>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Project Assets</h2>
                    <p className="text-gray-500">
                        This page demonstrates the integration of the file selector modal. 
                        Click "Open Gallery" to select or upload images.
                    </p>
                </div>

                {selectedFiles.length === 0 ? (
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-12 text-center bg-white">
                        <div className="mx-auto h-24 w-24 text-gray-300 mb-4 bg-gray-50 rounded-full flex items-center justify-center">
                            <ImagePlus className="w-10 h-10" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">No images selected</h3>
                        <p className="text-gray-500 mt-1 mb-6">Select images from the gallery to see them listed here.</p>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="text-primary font-medium hover:underline"
                        >
                            Open Media Gallery
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {selectedFiles.map((file) => (
                            <div key={file.id} className="bg-white rounded-xl shadow-sm border overflow-hidden group hover:shadow-md transition-shadow">
                                <div className="aspect-video relative overflow-hidden bg-gray-100">
                                    <img 
                                        src={file.url} 
                                        alt={file.filename} 
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-2">
                                        <button 
                                            onClick={() => removeFile(file.id)}
                                            className="p-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                                            title="Remove from view"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                <div className="p-4">
                                    <h4 className="font-medium text-gray-900 truncate" title={file.filename}>
                                        {file.filename}
                                    </h4>
                                    <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                                        <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                                        <span className="bg-gray-100 px-2 py-0.5 rounded-full uppercase">
                                            {file.mime_type.split('/')[1]}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* The Modal */}
            <FileSelectorModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSelect={handleSelectFiles}
                multiple={true}
                allowedTypes={['image/png', 'image/jpeg', 'image/webp', 'image/gif']}
            />
        </div>
    );
}