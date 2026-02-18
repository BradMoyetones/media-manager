import * as React from "react"

// Simple utility to replace @/lib/utils cn
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ")
}

interface DropzoneContextValue {
    isDragging: boolean
    fileRejections: FileRejection[]
    getRootProps: () => React.HTMLAttributes<HTMLDivElement>
    getInputProps: () => React.InputHTMLAttributes<HTMLInputElement>
}

const DropzoneContext = React.createContext<DropzoneContextValue | null>(null)

function useDropzoneContext() {
    const context = React.useContext(DropzoneContext)
    if (!context) throw new Error("Dropzone components must be wrapped in <Dropzone />")
    return context
}

export interface FileRejection {
    file: File
    errors: string[]
}

interface DropzoneProps extends React.ComponentProps<"div"> {
    onFilesDrop?: (files: File[]) => void
    onErrors?: (rejections: FileRejection[]) => void
    accept?: string[] // e.g. ['image/png', 'application/pdf']
    maxSize?: number // in bytes
    multiple?: boolean
    className?: string
    children?: React.ReactNode
}

function Dropzone({
    onFilesDrop,
    onErrors,
    accept,
    maxSize,
    multiple = false,
    className,
    children,
    ...props
}: DropzoneProps) {
    const [isDragging, setIsDragging] = React.useState(false)
    const [fileRejections, setFileRejections] = React.useState<FileRejection[]>([])
    const inputRef = React.useRef<HTMLInputElement>(null)

    const handleFiles = (fileList: FileList | null) => {
        if (!fileList) return
        const files = Array.from(fileList)
        const acceptedFiles: File[] = []
        const rejections: FileRejection[] = []

        files.forEach((file) => {
            const errors: string[] = []
            // Simple MIME check - in production consider more robust checking
            const fileType = file.type;
            if (accept && accept.length > 0) {
                 const isAccepted = accept.some(a => {
                    if (a.endsWith('/*')) {
                        const base = a.split('/')[0];
                        return fileType.startsWith(`${base}/`);
                    }
                    return fileType === a;
                 });
                 if (!isAccepted) errors.push("Tipo de archivo no permitido");
            }
            
            if (maxSize && file.size > maxSize) errors.push("Archivo demasiado grande")
            if (!multiple && files.length > 1 && files.indexOf(file) > 0) errors.push("Solo se permite un archivo")

            if (errors.length > 0) {
                rejections.push({ file, errors })
            } else {
                acceptedFiles.push(file)
            }
        })

        setFileRejections(rejections)
        if (rejections.length > 0) onErrors?.(rejections)
        if (acceptedFiles.length > 0) onFilesDrop?.(acceptedFiles)
    }

    const getRootProps = () => ({
        onDragOver: (e: React.DragEvent) => {
            e.preventDefault()
            setIsDragging(true)
        },
        onDragLeave: () => setIsDragging(false),
        onDrop: (e: React.DragEvent) => {
            e.preventDefault()
            setIsDragging(false)
            handleFiles(e.dataTransfer.files)
        },
        onClick: () => inputRef.current?.click(),
    })

    const getInputProps = () => ({
        type: "file",
        ref: inputRef,
        multiple,
        accept: accept?.join(","),
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => handleFiles(e.target.files),
        className: "hidden",
    })

    return (
        <DropzoneContext.Provider value={{ isDragging, fileRejections, getRootProps, getInputProps }}>
            <div
                data-slot="dropzone"
                className={cn("group/dropzone", className)}
                {...props}
            >
                {children}
            </div>
        </DropzoneContext.Provider>
    )
}

function DropzoneTrigger({ className, ...props }: React.ComponentProps<"div">) {
    const { getRootProps, isDragging } = useDropzoneContext()
    return (
        <div
            data-slot="dropzone-trigger"
            data-dragging={isDragging}
            {...getRootProps()}
            className={cn(
                "flex cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/50 transition-all hover:bg-muted/80 data-[dragging=true]:border-primary data-[dragging=true]:bg-primary/10",
                className
            )}
            {...props}
        />
    )
}

function DropzoneInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
    const { getInputProps } = useDropzoneContext()
    return <input data-slot="dropzone-input" {...getInputProps()} {...props} />
}

function DropzoneContent({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="dropzone-content"
            className={cn("flex flex-col items-center justify-center p-6 text-center", className)}
            {...props}
        />
    )
}

function DropzoneMessage({ className, ...props }: React.ComponentProps<"p">) {
    const { fileRejections } = useDropzoneContext()
    if (fileRejections.length === 0) return null

    return (
        <div className="mt-2 space-y-1">
            {fileRejections.map(({ file, errors }) => (
                <p key={file.name} className={cn("text-destructive text-xs font-medium", className)} {...props}>
                    {file.name}: {errors.join(", ")}
                </p>
            ))}
        </div>
    )
}

export { Dropzone, DropzoneTrigger, DropzoneInput, DropzoneContent, DropzoneMessage }