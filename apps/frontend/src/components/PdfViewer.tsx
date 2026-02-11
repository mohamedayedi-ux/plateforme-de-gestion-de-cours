import { Button } from '@/components/ui/button';
import { X, Download, ExternalLink } from 'lucide-react';

interface PdfViewerProps {
    isOpen: boolean;
    onClose: () => void;
    pdfUrl: string;
    title?: string;
    downloadUrl?: string;
}

export default function PdfViewer({ isOpen, onClose, pdfUrl, title = "Document PDF", downloadUrl }: PdfViewerProps) {
    const handleDownload = () => {
        const url = downloadUrl || pdfUrl;
        const link = document.createElement('a');
        link.href = url;
        link.download = title.endsWith('.pdf') ? title : `${title}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleOpenInNewTab = () => {
        window.open(pdfUrl, '_blank');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-background rounded-lg shadow-lg max-w-6xl w-full h-[90vh] flex flex-col">
                <div className="flex items-center justify-between p-6 pb-2 border-b">
                    <h2 className="text-lg font-semibold truncate">{title}</h2>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleDownload}
                            className="gap-2"
                        >
                            <Download className="h-4 w-4" />
                            Télécharger
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleOpenInNewTab}
                            className="gap-2"
                        >
                            <ExternalLink className="h-4 w-4" />
                            Ouvrir
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onClose}
                            className="h-8 w-8 p-0"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
                <div className="flex-1 p-4 bg-muted/20">
                    <iframe
                        src={pdfUrl}
                        className="w-full h-full border-0 rounded"
                        title={title}
                        loading="lazy"
                    />
                </div>
            </div>
        </div>
    );
}
