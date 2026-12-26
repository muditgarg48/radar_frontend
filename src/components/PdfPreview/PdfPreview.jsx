import React, { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import './PdfPreview.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

// Renders every page at the container's real width (sharp, readable text) inside a scroll window.
export default function PdfPreview({ file }) {

    const container = useRef(null);
    const [width, setWidth] = useState(0);
    const [pages, setPages] = useState(0);

    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
        observer.observe(container.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div className="pdf-preview" ref={container}>
            {width > 0 && (
                <Document file={file} onLoadSuccess={({ numPages }) => setPages(numPages)} loading={null}>
                    {Array.from({ length: pages }, (_, i) => (
                        <Page
                            key={i}
                            pageNumber={i + 1}
                            width={width}
                            renderAnnotationLayer={false}
                            renderTextLayer={false}
                            className="pdf-preview-page"
                        />
                    ))}
                </Document>
            )}
        </div>
    );
}
